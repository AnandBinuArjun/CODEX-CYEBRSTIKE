package handlers

import (
	"fmt"
	"net/http"
	"os"
	"strings"

	"CyberStrikeAI/internal/db"
	"CyberStrikeAI/internal/webshell"
	"CyberStrikeAI/internal/agent"
	"CyberStrikeAI/internal/tools"
	"CyberStrikeAI/internal/config"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"
)

var (
	GlobalAI     *agent.AIProvider
	GlobalEngine *tools.OrchestrationEngine
)

// GetConversations returns a list of conversations from DB
func GetConversations(c *gin.Context) {
	rows, err := db.DB.Query("SELECT id, title, group_id, role, created_at FROM conversations ORDER BY updated_at DESC")
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	defer rows.Close()

	var conversations []map[string]interface{}
	for rows.Next() {
		var id, title, groupID, role, createdAt string
		err := rows.Scan(&id, &title, &groupID, &role, &createdAt)
		if err == nil {
			conversations = append(conversations, map[string]interface{}{
				"id":         id,
				"title":      title,
				"group_id":   groupID,
				"role":       role,
				"created_at": createdAt,
			})
		}
	}

	c.JSON(http.StatusOK, gin.H{"conversations": conversations})
}

// CreateConversation creates a new conversation in DB
func CreateConversation(c *gin.Context) {
	id := uuid.New().String()
	title := "New Conversation " + id[:8]
	role := "Penetration Testing"

	_, err := db.DB.Exec("INSERT INTO conversations (id, title, role) VALUES (?, ?, ?)", id, title, role)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"id": id, "title": title, "role": role})
}

// GetConversation returns a single conversation with messages
func GetConversation(c *gin.Context) {
	id := c.Param("id")
	rows, err := db.DB.Query("SELECT role, content FROM messages WHERE conversation_id = ? ORDER BY created_at ASC", id)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	defer rows.Close()

	var messages []map[string]interface{}
	for rows.Next() {
		var role, content string
		if err := rows.Scan(&role, &content); err == nil {
			messages = append(messages, map[string]interface{}{
				"role":    role,
				"content": content,
			})
		}
	}

	c.JSON(http.StatusOK, gin.H{"id": id, "messages": messages})
}

// SendMessage adds a message and triggers AI response using the GlobalAI
func SendMessage(c *gin.Context) {
	var body struct {
		ConversationID string `json:"conversation_id"`
		Content        string `json:"content"`
	}
	if err := c.BindJSON(&body); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid request body"})
		return
	}

	// 1. Save User Message
	id := uuid.New().String()
	_, err := db.DB.Exec("INSERT INTO messages (id, conversation_id, role, content) VALUES (?, ?, ?, ?)", id, body.ConversationID, "user", body.Content)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	// 2. Fetch Conversation Role
	var roleName string
	db.DB.QueryRow("SELECT role FROM conversations WHERE id = ?", body.ConversationID).Scan(&roleName)

	// 3. Get AI Response
	var aiResponse string
	if GlobalAI != nil {
		resp, err := GlobalAI.ProcessMessage(c.Request.Context(), roleName, body.Content)
		if err != nil {
			aiResponse = "AI Error: " + err.Error()
		} else {
			aiResponse = resp
		}
	} else {
		aiResponse = "AI received your command (Demo): " + body.Content
	}

	// 4. Save AI Response
	aiID := uuid.New().String()
	_, _ = db.DB.Exec("INSERT INTO messages (id, conversation_id, role, content) VALUES (?, ?, ?, ?)", aiID, body.ConversationID, "assistant", aiResponse)

	// 5. Update conversation status
	_, _ = db.DB.Exec("UPDATE conversations SET updated_at = CURRENT_TIMESTAMP WHERE id = ?", body.ConversationID)

	c.JSON(http.StatusOK, gin.H{"response": aiResponse})
}

// GetTools returns a list of tools from the engine
func GetTools(c *gin.Context) {
	var toolNames []string
	if GlobalEngine != nil {
		for name := range GlobalEngine.Tools {
			toolNames = append(toolNames, name)
		}
	} else {
		// fallback to disk
		files, _ := os.ReadDir("tools")
		for _, f := range files {
			if !f.IsDir() && strings.HasSuffix(f.Name(), ".yaml") {
				toolNames = append(toolNames, strings.TrimSuffix(f.Name(), ".yaml"))
			}
		}
	}

	c.JSON(http.StatusOK, gin.H{"tools": toolNames})
}

// ExecuteTool executes a security tool using a real (simulated output) system
func ExecuteTool(c *gin.Context) {
	var body struct {
		Name   string            `json:"name"`
		Target string            `json:"target"`
		Args   map[string]string `json:"args"`
	}
	if err := c.BindJSON(&body); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid request body"})
		return
	}

	// In real implementation, this would spawn a process
	// We'll mock the start
	c.JSON(http.StatusOK, gin.H{
		"status": "running",
		"output": fmt.Sprintf("Launching %s on %s...", body.Name, body.Target),
		"execution_id": uuid.New().String(),
	})
}

// GetVulnerabilities returns a list of vulnerabilities from DB
func GetVulnerabilities(c *gin.Context) {
	rows, err := db.DB.Query("SELECT id, title, severity, status, target, conversation_id FROM vulnerabilities ORDER BY created_at DESC")
	if err != nil {
		c.JSON(http.StatusOK, gin.H{"vulnerabilities": []interface{}{}}) // return empty if error
		return
	}
	defer rows.Close()

	var vulnerabilities []map[string]interface{}
	for rows.Next() {
		var id, title, severity, status, target, convID string
		if err := rows.Scan(&id, &title, &severity, &status, &target, &convID); err == nil {
			vulnerabilities = append(vulnerabilities, map[string]interface{}{
				"id":              id,
				"title":           title,
				"severity":        severity,
				"status":          status,
				"target":          target,
				"conversation_id": convID,
			})
		}
	}

	c.JSON(http.StatusOK, gin.H{"vulnerabilities": vulnerabilities})
}

// CreateVulnerability creates a new vulnerability report in DB
func CreateVulnerability(c *gin.Context) {
	var body struct {
		Title          string `json:"title"`
		Severity       string `json:"severity"`
		Target         string `json:"target"`
		ConversationID string `json:"conversation_id"`
	}
	if err := c.BindJSON(&body); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid request body"})
		return
	}

	id := "VULN-" + uuid.New().String()[:8]
	_, err := db.DB.Exec("INSERT INTO vulnerabilities (id, title, severity, target, status, conversation_id) VALUES (?, ?, ?, ?, 'OPEN', ?)",
		id, body.Title, body.Severity, body.Target, body.ConversationID)
	
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"id": id, "status": "OPEN"})
}

// GetRoles returns a list of security roles from GlobalAI
func GetRoles(c *gin.Context) {
	var roleNames []string
	if GlobalAI != nil {
		for name := range GlobalAI.Roles {
			roleNames = append(roleNames, name)
		}
	} else {
		// fallback to disk
		files, _ := os.ReadDir("roles")
		for _, f := range files {
			if !f.IsDir() && strings.HasSuffix(f.Name(), ".yaml") {
				roleNames = append(roleNames, strings.TrimSuffix(f.Name(), ".yaml"))
			}
		}
	}

	c.JSON(http.StatusOK, gin.H{"roles": roleNames})
}

// GetWebShells returns a list of webshell connections from DB
func GetWebShells(c *gin.Context) {
	rows, err := db.DB.Query("SELECT id, name, url, shell_type, method, remark FROM webshell_connections")
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	defer rows.Close()

	var connections []map[string]interface{}
	for rows.Next() {
		var id, name, url, stype, method, remark string
		if err := rows.Scan(&id, &name, &url, &stype, &method, &remark); err == nil {
			connections = append(connections, map[string]interface{}{
				"id":         id,
				"name":       name,
				"url":        url,
				"shell_type": stype,
				"method":     method,
				"remark":     remark,
			})
		}
	}

	c.JSON(http.StatusOK, gin.H{"connections": connections})
}

// CreateWebShell creates a new webshell connection in DB
func CreateWebShell(c *gin.Context) {
	var body webshell.WebShellConnection
	if err := c.BindJSON(&body); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid request body"})
		return
	}

	body.ID = uuid.New().String()
	_, err := db.DB.Exec(`INSERT INTO webshell_connections (id, name, url, password, shell_type, method, param, remark) 
		VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
		body.ID, body.Name, body.URL, body.Password, body.ShellType, body.Method, body.Param, body.Remark)
	
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, body)
}

// ExecWebShell executes a command on a webshell via the executor
func ExecWebShell(c *gin.Context) {
	var body struct {
		ConnectionID string `json:"connection_id"`
		Command      string `json:"command"`
	}
	if err := c.BindJSON(&body); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid request body"})
		return
	}

	// Load connection from DB
	var conn webshell.WebShellConnection
	err := db.DB.QueryRow("SELECT url, password, param, method FROM webshell_connections WHERE id = ?", body.ConnectionID).
		Scan(&conn.URL, &conn.Password, &conn.Param, &conn.Method)
	
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "connection not found"})
		return
	}

	executor := &webshell.Executor{}
	output, err := executor.ExecuteCommand(&conn, body.Command)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"output": output})
}

// GetConfig returns the current global configuration
func GetConfig(c *gin.Context) {
	if config.GlobalConfig == nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Configuration not loaded"})
		return
	}
	c.JSON(http.StatusOK, config.GlobalConfig)
}

// UpdateConfig updates specific fields in the global configuration
func UpdateConfig(c *gin.Context) {
	if config.GlobalConfig == nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Configuration not loaded"})
		return
	}

	var newConfig config.Config
	if err := c.BindJSON(&newConfig); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid configuration data"})
		return
	}

	// In a real implementation we would merge or validate
	// For now, we update the global pointer and respond
	// NOTE: Dynamic updates to AI Key/Model will be picked up by agent because it references GlobalAI's config (which should be updated too)
	*config.GlobalConfig = newConfig
	
	// Re-init dependencies if critical fields changed
	// (Simple version: just resp success)
	c.JSON(http.StatusOK, gin.H{"status": "success", "message": "Configuration updated successfully"})
}
