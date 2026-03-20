package config

import (
	"fmt"
	"os"

	"github.com/spf13/viper"
)

type Config struct {
	Name     string `mapstructure:"name"`
	Version  string `mapstructure:"version"`
	Auth     Auth   `mapstructure:"auth"`
	Server   Server `mapstructure:"server"`
	Log      Log    `mapstructure:"log"`
	MCP      MCP    `mapstructure:"mcp"`
	OpenAI   OpenAI `mapstructure:"openai"`
	Database DB     `mapstructure:"database"`
	Security Sec    `mapstructure:"security"`
	Knowledge Know  `mapstructure:"knowledge"`
	RolesDir  string `mapstructure:"roles_dir"`
	SkillsDir string `mapstructure:"skills_dir"`
}

type Auth struct {
	Password             string `mapstructure:"password"`
	SessionDurationHours int    `mapstructure:"session_duration_hours"`
}

type Server struct {
	Host string `mapstructure:"host"`
	Port int    `mapstructure:"port"`
}

type Log struct {
	Level  string `mapstructure:"level"`
	Output string `mapstructure:"output"`
}

type MCP struct {
	Enabled          bool   `mapstructure:"enabled"`
	Host             string `mapstructure:"host"`
	Port             int    `mapstructure:"port"`
	AuthHeader       string `mapstructure:"auth_header"`
	AuthHeaderValue  string `mapstructure:"auth_header_value"`
}

type OpenAI struct {
	APIKey  string `mapstructure:"api_key"`
	BaseURL string `mapstructure:"base_url"`
	Model   string `mapstructure:"model"`
}

type DB struct {
	Path            string `mapstructure:"path"`
	KnowledgeDBPath string `mapstructure:"knowledge_db_path"`
}

type Sec struct {
	ToolsDir string `mapstructure:"tools_dir"`
}

type Know struct {
	Enabled   bool      `mapstructure:"enabled"`
	BasePath  string    `mapstructure:"base_path"`
	Embedding Embedding `mapstructure:"embedding"`
	Retrieval Retrieval `mapstructure:"retrieval"`
}

type Embedding struct {
	Provider string `mapstructure:"provider"`
	Model    string `mapstructure:"model"`
	BaseURL  string `mapstructure:"base_url"`
	APIKey   string `mapstructure:"api_key"`
}

type Retrieval struct {
	TopK                int     `mapstructure:"top_k"`
	SimilarityThreshold float64 `mapstructure:"similarity_threshold"`
	HybridWeight        float64 `mapstructure:"hybrid_weight"`
}

var GlobalConfig *Config

func LoadConfig(path string) (*Config, error) {
	viper.SetConfigFile(path)
	viper.AutomaticEnv()

	if err := viper.ReadInConfig(); err != nil {
		return nil, fmt.Errorf("failed to read config: %v", err)
	}

	var cfg Config
	if err := viper.Unmarshal(&cfg); err != nil {
		return nil, fmt.Errorf("failed to unmarshal config: %v", err)
	}

	if cfg.Auth.Password == "" || cfg.Auth.Password == "change-me" {
		// In a real app we'd generate a strong password, but here we just warn or keep it simple
		fmt.Println("Warning: auth.password is empty or default")
	}

	// Ensure data directory exists
	if _, err := os.Stat("data"); os.IsNotExist(err) {
		os.Mkdir("data", 0755)
	}

	GlobalConfig = &cfg
	return &cfg, nil
}
