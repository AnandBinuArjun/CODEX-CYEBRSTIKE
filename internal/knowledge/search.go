package knowledge

import (
	"fmt"
	"io/ioutil"
	"path/filepath"
	"strings"

	"CyberStrikeAI/internal/config"
)

type KnowledgeItem struct {
	ID       string `json:"id"`
	Title    string `json:"title"`
	Content  string `json:"content"`
	Category string `json:"category"`
}

type KnowledgeBase struct {
	Config *config.Know
	Items  []KnowledgeItem
}

func NewKnowledgeBase(cfg *config.Know) *KnowledgeBase {
	return &KnowledgeBase{
		Config: cfg,
		Items:  []KnowledgeItem{},
	}
}

func (kb *KnowledgeBase) LoadItems() error {
	if !kb.Config.Enabled {
		return nil
	}

	// This would scan the base_path for Markdown files
	files, err := ioutil.ReadDir(kb.Config.BasePath)
	if err != nil {
		fmt.Printf("Warning: failed to read knowledge base path %s: %v\n", kb.Config.BasePath, err)
		return nil
	}

	for _, f := range files {
		if f.IsDir() {
			innerFiles, _ := ioutil.ReadDir(filepath.Join(kb.Config.BasePath, f.Name()))
			for _, mf := range innerFiles {
				if strings.HasSuffix(mf.Name(), ".md") {
					data, _ := ioutil.ReadFile(filepath.Join(kb.Config.BasePath, f.Name(), mf.Name()))
					kb.Items = append(kb.Items, KnowledgeItem{
						ID:       mf.Name(),
						Title:    strings.TrimSuffix(mf.Name(), ".md"),
						Content:  string(data),
						Category: f.Name(),
					})
				}
			}
		}
	}

	return nil
}

func (kb *KnowledgeBase) Search(query string) []KnowledgeItem {
	var results []KnowledgeItem
	for _, item := range kb.Items {
		if strings.Contains(strings.ToLower(item.Title), strings.ToLower(query)) ||
			strings.Contains(strings.ToLower(item.Content), strings.ToLower(query)) {
			results = append(results, item)
		}
	}
	return results
}
