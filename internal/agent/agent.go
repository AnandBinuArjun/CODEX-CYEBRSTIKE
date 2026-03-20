package agent

import (
	"context"
	"fmt"
	"io/ioutil"
	"path/filepath"
	"strings"

	"CyberStrikeAI/internal/config"
	"CyberStrikeAI/internal/tools"

	openai "github.com/sashabaranov/go-openai"
	"gopkg.in/yaml.v3"
)

type Role struct {
	Name        string   `yaml:"name"`
	Description string   `yaml:"description"`
	SystemPrompt string   `yaml:"system_prompt"`
	Tools       []string `yaml:"tools"`
}

type AIProvider struct {
	Client *openai.Client
	Config *config.OpenAI
	Engine *tools.OrchestrationEngine
	Roles  map[string]Role
}

func NewAIProvider(cfg *config.Config, engine *tools.OrchestrationEngine) *AIProvider {
	clientCfg := openai.DefaultConfig(cfg.OpenAI.APIKey)
	if cfg.OpenAI.BaseURL != "" {
		clientCfg.BaseURL = cfg.OpenAI.BaseURL
	}

	p := &AIProvider{
		Client: openai.NewClientWithConfig(clientCfg),
		Config: &cfg.OpenAI,
		Engine: engine,
		Roles:  make(map[string]Role),
	}
	p.LoadRoles("roles")
	return p
}

func (p *AIProvider) LoadRoles(rolesDir string) {
	files, _ := ioutil.ReadDir(rolesDir)
	for _, f := range files {
		if strings.HasSuffix(f.Name(), ".yaml") {
			data, _ := ioutil.ReadFile(filepath.Join(rolesDir, f.Name()))
			var r Role
			yaml.Unmarshal(data, &r)
			p.Roles[r.Name] = r
		}
	}
}

func (p *AIProvider) ProcessMessage(ctx context.Context, roleName string, userMessage string) (string, error) {
	role, ok := p.Roles[roleName]
	systemPrompt := "You are CyberStrikeAI, a professional cybersecurity assistant."
	if ok {
		systemPrompt = role.SystemPrompt
	}

	// Dynamic tool context
	var toolsAvailable []string
	for name, tool := range p.Engine.Tools {
		toolsAvailable = append(toolsAvailable, fmt.Sprintf("- %s: %s", name, tool.ShortDescription))
	}
	systemPrompt += "\n\nYou have access to the following tools via MCP:\n" + strings.Join(toolsAvailable, "\n")
	systemPrompt += "\n\nPlease provide tactical guidance, step-by-step instructions, and tool commands based on the user's request."

	resp, err := p.Client.CreateChatCompletion(
		ctx,
		openai.ChatCompletionRequest{
			Model: p.Config.Model,
			Messages: []openai.ChatCompletionMessage{
				{
					Role:    openai.ChatMessageRoleSystem,
					Content: systemPrompt,
				},
				{
					Role:    openai.ChatMessageRoleUser,
					Content: userMessage,
				},
			},
		},
	)

	if err != nil {
		return "", fmt.Errorf("AI completion error: %v", err)
	}

	if len(resp.Choices) > 0 {
		return resp.Choices[0].Message.Content, nil
	}

	return "I am sorry, I couldn't process your request.", nil
}
