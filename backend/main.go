package main

import (
	"context"
	"database/sql"
	"log"
	"net/http"
	"os"
	"strings"

	"github.com/coreos/go-oidc/v3/oidc"
	"github.com/gin-gonic/gin"
	_ "github.com/go-sql-driver/mysql"
)

var (
	db       *sql.DB
	verifier *oidc.IDTokenVerifier
)

func main() {
	var err error

	// Connect to MySQL
	mysqlDSN := os.Getenv("MYSQL_DSN")
	if mysqlDSN == "" {
		// Fallback for local dev if not set in env
		log.Fatal("MYSQL_DSN not set")
	}
	db, err = sql.Open("mysql", mysqlDSN)
	if err != nil {
		log.Fatalf("Could not connect to the database: %v", err)
	}
	defer db.Close()

	// Initialize OIDC Verifier
	initOIDC()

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
	}

	ctx := context.Background()
	provider, err := oidc.NewProvider(ctx, providerURL)
	if err != nil {
		// In a real scenario, we might want to retry or fail hard.
		// For dev, we'll log and maybe skip if Keycloak isn't up yet,
		// but middleware will fail.
		log.Printf("Failed to query provider: %v", err)
		return
	}

	oidcConfig := &oidc.Config{
		ClientID: "lar-client",
		// SkipClientIDCheck: true, // Uncomment if you want to skip client ID check
	}
	verifier = provider.Verifier(oidcConfig)
}

func authMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		if verifier == nil {
			// Try to init again if it failed on startup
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

		c.Set("claims", claims)
		c.Next()
	}
}
