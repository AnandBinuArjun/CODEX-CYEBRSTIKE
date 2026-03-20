package main

import (
	"context"
	"fmt"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"CyberStrikeAI/internal/config"
	"CyberStrikeAI/internal/db"
	"CyberStrikeAI/internal/handlers"
	"CyberStrikeAI/internal/agent"
	"CyberStrikeAI/internal/tools"
	"CyberStrikeAI/internal/mcp"

	"github.com/gin-gonic/gin"
	"github.com/gin-contrib/cors"
)

func main() {
	// Load config
	cfg, err := config.LoadConfig("config.yaml")
	if err != nil {
		log.Fatalf("Fatal: %v", err)
	}

	// Init DB
	if err := db.InitDB(cfg.Database.Path); err != nil {
		log.Fatalf("Fatal: %v", err)
	}
	defer db.Close()

	// Init Engine & AI
	engine := tools.NewOrchestrationEngine("tools")
	engine.LoadTools()
	ai := agent.NewAIProvider(cfg, engine)

	// Set as Global
	handlers.GlobalAI = ai
	handlers.GlobalEngine = engine

	// Init MCP
	mcpServer := mcp.NewMCPServer(engine)

	// Gin setup
	gin.SetMode(gin.ReleaseMode)
	if cfg.Log.Level == "debug" {
		gin.SetMode(gin.DebugMode)
	}
	r := gin.Default()

	// CORS
	r.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"*"},
		AllowMethods:     []string{"GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Length", "Content-Type", "Authorization"},
		ExposeHeaders:    []string{"Content-Length"},
		MaxAge:           12 * time.Hour,
	}))

	// Static files
	// Static files for React Frontend
	r.Static("/assets", "./frontend/dist/assets")
	r.StaticFile("/favicon.ico", "./frontend/dist/favicon.ico")

	// Main React APP Route
	r.GET("/", func(c *gin.Context) {
		c.File("./frontend/dist/index.html")
	})

	// Fallback for SPA routing - any non-api route goes to index.html
	r.NoRoute(func(c *gin.Context) {
		c.File("./frontend/dist/index.html")
	})

	api := r.Group("/api")
	{
		// Conversations
		api.GET("/conversations", handlers.GetConversations)
		api.POST("/conversations", handlers.CreateConversation)
		api.GET("/conversations/:id", handlers.GetConversation)
		api.POST("/conversations/message", handlers.SendMessage)

		// Tools
		api.GET("/tools", handlers.GetTools)
		api.POST("/tools/execute", handlers.ExecuteTool)

		// Vulnerabilities
		api.GET("/vulnerabilities", handlers.GetVulnerabilities)
		api.POST("/vulnerabilities", handlers.CreateVulnerability)

		// Roles
		api.GET("/roles", handlers.GetRoles)

		// WebShell
		api.GET("/webshell/connections", handlers.GetWebShells)
		api.POST("/webshell/connections", handlers.CreateWebShell)
		api.POST("/webshell/exec", handlers.ExecWebShell)

		// Config / Settings
		api.GET("/config", handlers.GetConfig)
		api.POST("/config/update", handlers.UpdateConfig)

		// MCP native integration
		mcpServer.RegisterRoutes(api, cfg)
	}

	// Server start
	addr := fmt.Sprintf("%s:%d", cfg.Server.Host, cfg.Server.Port)
	srv := &http.Server{
		Addr:    addr,
		Handler: r,
	}

	fmt.Printf("CODEX CYEBRSTIKE server starting on %s\n", addr)
	go func() {
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("listen: %s\n", err)
		}
	}()

	// Graceful shutdown
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit
	fmt.Println("Shutting down server...")

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	if err := srv.Shutdown(ctx); err != nil {
		log.Fatal("Server forced to shutdown:", err)
	}

	fmt.Println("Server exiting")
}
