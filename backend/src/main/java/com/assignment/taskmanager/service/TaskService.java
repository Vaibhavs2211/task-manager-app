package com.assignment.taskmanager.service;

import java.util.List;

import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

import com.assignment.taskmanager.dto.TaskRequest;
import com.assignment.taskmanager.dto.TaskResponse;
import com.assignment.taskmanager.exception.ResourceNotFoundException;
import com.assignment.taskmanager.model.Task;
import com.assignment.taskmanager.model.User;
import com.assignment.taskmanager.repository.TaskRepository;
import com.assignment.taskmanager.repository.UserRepository;

@Service
public class TaskService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;

    public TaskService(TaskRepository taskRepository, UserRepository userRepository) {
        this.taskRepository = taskRepository;
        this.userRepository = userRepository;
    }

    public List<TaskResponse> getTasks(Authentication authentication) {
        User user = getCurrentUser(authentication);
        return taskRepository.findByUserIdOrderByUpdatedAtDesc(user.getId())
                .stream()
                .map(TaskResponse::from)
                .toList();
    }

    public TaskResponse createTask(TaskRequest request, Authentication authentication) {
        User user = getCurrentUser(authentication);
        Task task = new Task();
        task.setTitle(request.getTitle().trim());
        task.setDescription(request.getDescription() == null ? "" : request.getDescription().trim());
        task.setStage(request.getStage());
        task.setUser(user);
        return TaskResponse.from(taskRepository.save(task));
    }

    public TaskResponse updateTask(Long taskId, TaskRequest request, Authentication authentication) {
        User user = getCurrentUser(authentication);
        Task task = taskRepository.findByIdAndUserId(taskId, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));

        task.setTitle(request.getTitle().trim());
        task.setDescription(request.getDescription() == null ? "" : request.getDescription().trim());
        task.setStage(request.getStage());
        return TaskResponse.from(taskRepository.save(task));
    }

    public void deleteTask(Long taskId, Authentication authentication) {
        User user = getCurrentUser(authentication);
        Task task = taskRepository.findByIdAndUserId(taskId, user.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));
        taskRepository.delete(task);
    }

    private User getCurrentUser(Authentication authentication) {
        String email = authentication.getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }
}
