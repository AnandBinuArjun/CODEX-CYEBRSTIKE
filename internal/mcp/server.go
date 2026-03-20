package mcp

import (
	"fmt"
	"net/http"

	"CyberStrikeAI/internal/config"
	"CyberStrikeAI/internal/tools"

	"github.com/gin-gonic/gin"
)

type MCPServer struct {
	Engine *tools.OrchestrationEngine
}

type MCPTool struct {
	Name        string      `json:"name"`
	Description string      `json:"description"`
	InputSchema interface{} `json:"inputSchema"`
}

type CallToolRequest struct {
	Name      string                 `json:"name"`
	Arguments map[string]interface{} `json:"arguments"`
}

func NewMCPServer(engine *tools.OrchestrationEngine) *MCPServer {
	return &MCPServer{
		Engine: engine,
	}
}

func (s *MCPServer) RegisterRoutes(r *gin.RouterGroup, cfg *config.Config) {
	mcpGroup := r.Group("/mcp")
	{
		// Native MCP-like endpoints
		mcpGroup.GET("/tools", s.ListTools)
		mcpGroup.POST("/tools/call", s.CallTool)
	}
}

func (s *MCPServer) ListTools(c *gin.Context) {
	var mcpTools []MCPTool
	for name, tool := range s.Engine.Tools {
		mcpTools = append(mcpTools, MCPTool{
			Name:        name,
			Description: tool.ShortDescription,
			InputSchema: map[string]interface{}{
				"type": "object",
				"properties": map[string]interface{}{
					"target": map[string]interface{}{"type": "string"},
					"ports":  map[string]interface{}{"type": "string"},
				},
			},
		})
	}

	c.JSON(http.StatusOK, gin.H{"tools": mcpTools})
}

func (s *MCPServer) CallTool(c *gin.Context) {
	var req CallToolRequest
	if err := c.BindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid request"})
		return
	}

	params := make(map[string]string)
	for k, v := range req.Arguments {
		params[k] = fmt.Sprintf("%v", v)
	}

	output, err := s.Engine.Execute(req.Name, params)
	if err != nil {
		c.JSON(http.StatusOK, gin.H{
			"isError": true,
			"content": []interface{}{
				map[string]string{"type": "text", "text": fmt.Sprintf("Error: %v\nOutput: %s", err, output)},
			},
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"isError": false,
		"content": []interface{}{
			map[string]string{"type": "text", "text": output},
		},
	})
}
