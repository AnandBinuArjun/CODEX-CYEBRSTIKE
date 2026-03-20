package models

import (
	"time"

	"github.com/google/uuid"
)

type TaskStatus string

const (
	Pending   TaskStatus = "PENDING"
	Running   TaskStatus = "RUNNING"
	Completed TaskStatus = "COMPLETED"
	Failed    TaskStatus = "FAILED"
	Cancelled TaskStatus = "CANCELLED"
)

type BatchTaskQueue struct {
	ID        string    `json:"id"`
	Name      string    `json:"name"`
	Tasks     []Task    `json:"tasks"`
	Status    TaskStatus `json:"status"`
	CreatedAt time.Time `json:"created_at"`
}

type Task struct {
	ID             string    `json:"id"`
	ConversationID string    `json:"conversation_id"`
	Command        string    `json:"command"`
	Status         TaskStatus `json:"status"`
	Output         string    `json:"output"`
	Result         string    `json:"result"`
	StartedAt      time.Time `json:"startedAt"`
	FinishedAt     time.Time `json:"finishedAt"`
}

func NewBatchTaskQueue(name string) *BatchTaskQueue {
	return &BatchTaskQueue{
		ID:        uuid.New().String(),
		Name:      name,
		Tasks:     []Task{},
		Status:    Pending,
		CreatedAt: time.Now(),
	}
}

func (q *BatchTaskQueue) AddTask(command string) {
	q.Tasks = append(q.Tasks, Task{
		ID:      uuid.New().String(),
		Command: command,
		Status:  Pending,
	})
}
