package main

import (
	"context"
	"database/sql"
	"log"
	"net/http"
	"os"
	"strings"

	"github.com/Nerzal/gocloak/v13"
	"github.com/coreos/go-oidc/v3/oidc"
	"github.com/gin-gonic/gin"
	_ "github.com/go-sql-driver/mysql"
)

var (
	db             *sql.DB
	verifier       *oidc.IDTokenVerifier
	keycloakClient *gocloak.GoCloak
	realm          = "lar-sso"
	// Backend Service Account for Admin Tasks
	backendClientID = "cecor-backend"
	// Ensure this matches realm-export.json or ENV
	backendClientSecret = "cecor-staging-secret" // TODO: Load from env for production
)

// Group IDs (Should be fetched dynamically ideally, but hardcoded for POC)
// These IDs come from the setup script output or DB.
// Update these after running setup_phase2.sh if they differ.
// In a real app, query Keycloak API to find group by name.
const (
	GroupCecor    = "CECOR"
	GroupLarMedic = "LAR-MEDIC"
)

func main() {
	var err error

	// Connect to MySQL
	mysqlDSN := os.Getenv("MYSQL_DSN")
	if mysqlDSN == "" {
		log.Println("MYSQL_DSN not set, skipping DB connection for now")
	} else {
		db, err = sql.Open("mysql", mysqlDSN)
		if err != nil {
			log.Fatalf("Could not connect to the database: %v", err)
		}
		defer db.Close()
	}

	// Initialize OIDC Verifier
	initOIDC()

	// Initialize GoCloak
	keycloakUrl := os.Getenv("KEYCLOAK_URL")
	if keycloakUrl == "" {
		keycloakUrl = "http://localhost:8081" // Base URL unlike OIDC which needs /realms/...
	}
	keycloakClient = gocloak.NewClient(keycloakUrl)

	// --- Gin Router Setup ---
	r := gin.Default()

	// Public endpoint
	r.GET("/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"status": "ok"})
	})

	// Protected API group
	api := r.Group("/api")
	api.Use(authMiddleware())
	{
		api.GET("/userinfo", func(c *gin.Context) {
			claims := c.MustGet("claims").(map[string]interface{})
			c.JSON(http.StatusOK, gin.H{
				"user":    claims,
				"message": "Hello from protected backend!",
			})
		})

		// Scoped Admin Endpoints
		api.GET("/users", listUsersReferenced)
		api.POST("/users", createUserScoped)
	}

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	if err := r.Run(":" + port); err != nil {
		log.Fatalf("Failed to run server: %v", err)
	}
}

func initOIDC() {
	providerURL := os.Getenv("KEYCLOAK_URL")
	if providerURL == "" {
		providerURL = "http://localhost:8081/realms/lar-sso"
	} else {
		// Ensure OIDC provider URL has structure
		if !strings.Contains(providerURL, "/realms/") {
			providerURL = providerURL + "/realms/lar-sso"
		}
	}

	ctx := context.Background()
	provider, err := oidc.NewProvider(ctx, providerURL)
	if err != nil {
		log.Printf("Failed to query provider: %v", err)
		return
	}

	oidcConfig := &oidc.Config{
		ClientID: "lar-client",
	}
	verifier = provider.Verifier(oidcConfig)
}

func authMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		if verifier == nil {
			initOIDC()
			if verifier == nil {
				c.AbortWithStatusJSON(http.StatusInternalServerError, gin.H{"error": "OIDC provider not initialized"})
				return
			}
		}

		authHeader := c.GetHeader("Authorization")
		if authHeader == "" {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "No Authorization header"})
			return
		}

		parts := strings.Split(authHeader, " ")
		if len(parts) != 2 || parts[0] != "Bearer" {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "Invalid Authorization header format"})
			return
		}

		tokenString := parts[1]
		ctx := c.Request.Context()
		idToken, err := verifier.Verify(ctx, tokenString)
		if err != nil {
			c.AbortWithStatusJSON(http.StatusUnauthorized, gin.H{"error": "Invalid token: " + err.Error()})
			return
		}

		var claims map[string]interface{}
		if err := idToken.Claims(&claims); err != nil {
			c.AbortWithStatusJSON(http.StatusInternalServerError, gin.H{"error": "Failed to parse claims"})
			return
		}

		// Save raw token for forwarding to Keycloak API if needed,
		// though we will use Service Account for admin tasks.
		// We use claims to determine WHO makes the request.
		c.Set("claims", claims)
		c.Next()
	}
}

// Logic to determine scope based on roles
func getScopeFromClaims(claims map[string]interface{}) string {
	resourceAccess, ok := claims["resource_access"].(map[string]interface{})
	if !ok {
		return ""
	}
	clientAccess, ok := resourceAccess["lar-client"].(map[string]interface{})
	if !ok {
		return ""
	}
	roles, ok := clientAccess["roles"].([]interface{})
	if !ok {
		return ""
	}

	for _, r := range roles {
		roleName := r.(string)
		if roleName == "admin-cecor" {
			return GroupCecor
		}
		if roleName == "admin-larmedic" {
			return GroupLarMedic
		}
		// Super admin could return "ALL"
	}
	return ""
}

// Get Service Account Token to perform Admin actions
func getAdminToken(ctx context.Context) (string, error) {
	// Client Credentials Grant
	token, err := keycloakClient.LoginClient(ctx, backendClientID, backendClientSecret, realm)
	if err != nil {
		return "", err
	}
	return token.AccessToken, nil
}

func listUsersReferenced(c *gin.Context) {
	claims := c.MustGet("claims").(map[string]interface{})
	scope := getScopeFromClaims(claims)

	if scope == "" {
		c.JSON(http.StatusForbidden, gin.H{"error": "Insufficient permissions"})
		return
	}

	ctx := context.Background()
	token, err := getAdminToken(ctx)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get admin token: " + err.Error()})
		return
	}

	// First we need to find the Group ID by name (scope)
	// In production, cache this map "Name -> ID"
	groups, err := keycloakClient.GetGroups(ctx, token, realm, gocloak.GetGroupsParams{
		Search: gocloak.StringP(scope),
	})
	if err != nil || len(groups) == 0 {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Target group not found"})
		return
	}
	groupID := *groups[0].ID

	// Now list members of this group
	users, err := keycloakClient.GetGroupMembers(ctx, token, realm, groupID, gocloak.GetGroupsParams{})
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch users"})
		return
	}

	c.JSON(http.StatusOK, users)
}

type CreateUserRequest struct {
	Username  string `json:"username" binding:"required"`
	Email     string `json:"email" binding:"required,email"`
	FirstName string `json:"firstName"`
	LastName  string `json:"lastName"`
	Password  string `json:"password" binding:"required,min=6"`
}

func createUserScoped(c *gin.Context) {
	var req CreateUserRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	claims := c.MustGet("claims").(map[string]interface{})
	scope := getScopeFromClaims(claims)

	if scope == "" {
		c.JSON(http.StatusForbidden, gin.H{"error": "Insufficient permissions"})
		return
	}

	ctx := context.Background()
	token, err := getAdminToken(ctx)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get admin token"})
		return
	}

	// 1. Create User
	user := gocloak.User{
		Username:      gocloak.StringP(req.Username),
		Email:         gocloak.StringP(req.Email),
		FirstName:     gocloak.StringP(req.FirstName),
		LastName:      gocloak.StringP(req.LastName),
		Enabled:       gocloak.BoolP(true),
		EmailVerified: gocloak.BoolP(true),
	}

	userID, err := keycloakClient.CreateUser(ctx, token, realm, user)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create user: " + err.Error()})
		return
	}

	// 2. Set Password
	err = keycloakClient.SetPassword(ctx, token, userID, realm, req.Password, false)
	if err != nil {
		// Try to cleanup?
		c.JSON(http.StatusCreated, gin.H{"warning": "User created but password failed", "userId": userID})
		return
	}

	// 3. Add to Group
	// Find Group ID again
	groups, _ := keycloakClient.GetGroups(ctx, token, realm, gocloak.GetGroupsParams{
		Search: gocloak.StringP(scope),
	})
	if len(groups) > 0 {
		groupID := *groups[0].ID
		err = keycloakClient.AddUserToGroup(ctx, token, realm, userID, groupID)
		if err != nil {
			c.JSON(http.StatusCreated, gin.H{"warning": "User created but failed to add to group", "userId": userID})
			return
		}
	}

	c.JSON(http.StatusCreated, gin.H{"message": "User created and added to scoped group", "userId": userID})
}
