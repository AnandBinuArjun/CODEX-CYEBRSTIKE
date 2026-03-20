package tools

import (
	"fmt"
	"io/ioutil"
	"os/exec"
	"path/filepath"
	"strings"

	"gopkg.in/yaml.v3"
)

type ToolDefinition struct {
	Name             string      `yaml:"name"`
	Command          string      `yaml:"command"`
	Args             []string    `yaml:"args"`
	Enabled          bool        `yaml:"enabled"`
	ShortDescription string      `yaml:"short_description"`
	Parameters       []Parameter `yaml:"parameters"`
}

type Parameter struct {
	Name        string `yaml:"name"`
	Type        string `yaml:"type"`
	Description string `yaml:"description"`
	Required    bool   `yaml:"required"`
	Flag        string `yaml:"flag"`
	Position    *int   `yaml:"position"`
}

type OrchestrationEngine struct {
	ToolsDir string
	Tools    map[string]ToolDefinition
}

func NewOrchestrationEngine(toolsDir string) *OrchestrationEngine {
	return &OrchestrationEngine{
		ToolsDir: toolsDir,
		Tools:    make(map[string]ToolDefinition),
	}
}

func (e *OrchestrationEngine) LoadTools() error {
	files, err := ioutil.ReadDir(e.ToolsDir)
	if err != nil {
		return err
	}

	for _, f := range files {
		if !f.IsDir() && (strings.HasSuffix(f.Name(), ".yaml") || strings.HasSuffix(f.Name(), ".yml")) {
			data, err := ioutil.ReadFile(filepath.Join(e.ToolsDir, f.Name()))
			if err != nil {
				fmt.Printf("Error reading tool file %s: %v\n", f.Name(), err)
				continue
			}

			var tool ToolDefinition
			if err := yaml.Unmarshal(data, &tool); err != nil {
				fmt.Printf("Error unmarshaling tool file %s: %v\n", f.Name(), err)
				continue
			}

			if tool.Enabled {
				e.Tools[tool.Name] = tool
			}
		}
	}

	return nil
}

func (e *OrchestrationEngine) Execute(toolName string, params map[string]string) (string, error) {
	tool, ok := e.Tools[toolName]
	if !ok {
		return "", fmt.Errorf("tool %s not found", toolName)
	}

	args := append([]string{}, tool.Args...)

	// Handle parameters
	for _, p := range tool.Parameters {
		val, ok := params[p.Name]
		if !ok && p.Required {
			return "", fmt.Errorf("required parameter %s missing for tool %s", p.Name, toolName)
		}

		if ok {
			if p.Flag != "" {
				args = append(args, p.Flag, val)
			} else if p.Position != nil {
				// This is a bit naive, but for a mock/educational project it works
				args = append(args, val)
			}
		}
	}

	cmd := exec.Command(tool.Command, args...)
	output, err := cmd.CombinedOutput()
	if err != nil {
		return string(output), fmt.Errorf("tool execution failed: %v", err)
	}

	return string(output), nil
}
