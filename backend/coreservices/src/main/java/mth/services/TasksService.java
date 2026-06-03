package mth.services;

import java.util.HashMap;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import mth.models.Tasks;
import mth.repository.TaskRepository;

@Service
public class TasksService {

    @Autowired
    TaskRepository TR;

    // Add Task
    public Object addTask(Tasks T)
    {
        Map<String, Object> response = new HashMap<>();

        try {

            if (T.getTask() == null || T.getTask().trim().isEmpty()
                    || T.getDesc() == null || T.getDesc().trim().isEmpty()) {

                response.put("code", 400);
                response.put("message", "Task and Description are required");

                return response;
            }

            T.setStatus("Unassigned");
            TR.save(T);

            response.put("code", 200);
            response.put("message", "Task Added Successfully");
            response.put("data", T);

        }
        catch (Exception e) {

            response.put("code", 500);
            response.put("message", e.getMessage());
        }

        return response;
    }

    // List Tasks
    public Object listTasks()
    {
        return TR.findAll();
    }

    public Object listAssignedTasks(Long userId, String fullname)
    {
        if(userId == null && (fullname == null || fullname.trim().isEmpty())) {
            return TR.findAll();
        }

        return TR.findByAssignedUserIdOrAssignedUserIgnoreCase(
                userId,
                fullname == null ? "" : fullname.trim()
        );
    }

    // Delete Task
    public Object deleteTask(Long id)
    {
        Map<String, Object> response = new HashMap<>();

        try {

            if (!TR.existsById(id)) {

                response.put("code", 404);
                response.put("message", "Task Not Found");

                return response;
            }

            TR.deleteById(id);

            response.put("code", 200);
            response.put("message", "Task Deleted Successfully");

        }
        catch (Exception e) {

            response.put("code", 500);
            response.put("message", e.getMessage());
        }

        return response;
    }

    // Assign Task
    public Object assignTask(Map<String, Object> data)
    {
        Map<String, Object> response = new HashMap<>();

        try {
            Long taskId = Long.valueOf(String.valueOf(data.get("taskId")));
            Tasks task = TR.findById(taskId).orElse(null);

            if(task == null) {
                response.put("code", 404);
                response.put("message", "Task Not Found");
                return response;
            }

            String assignedUser = String.valueOf(data.get("assignedUser")).trim();
            String dueDate = String.valueOf(data.get("dueDate")).trim();
            String dueTime = String.valueOf(data.get("dueTime")).trim();

            if(assignedUser.isEmpty() || dueDate.isEmpty() || dueTime.isEmpty()) {
                response.put("code", 400);
                response.put("message", "User, due date and due time are required");
                return response;
            }

            Tasks assignedTask = new Tasks();
            assignedTask.setTask(task.getTask());
            assignedTask.setDesc(task.getDesc());

            Object userId = data.get("assignedUserId");
            if(userId != null && !String.valueOf(userId).trim().isEmpty()) {
                assignedTask.setAssignedUserId(Long.valueOf(String.valueOf(userId)));
            }

            Object role = data.get("assignedRole");
            if(role != null) {
                assignedTask.setAssignedRole(String.valueOf(role));
            }

            assignedTask.setAssignedUser(assignedUser);
            assignedTask.setDueDate(dueDate);
            assignedTask.setDueTime(dueTime);
            assignedTask.setStatus("Pending");

            TR.save(assignedTask);

            response.put("code", 200);
            response.put("message", "Task Assigned Successfully");
            response.put("data", assignedTask);
        }
        catch (Exception e) {
            response.put("code", 500);
            response.put("message", e.getMessage());
        }

        return response;
    }

    public Object completeTask(Long id)
    {
        Map<String, Object> response = new HashMap<>();

        try {
            Tasks task = TR.findById(id).orElse(null);

            if(task == null) {
                response.put("code", 404);
                response.put("message", "Task Not Found");
                return response;
            }

            task.setStatus("Completed");
            TR.save(task);

            response.put("code", 200);
            response.put("message", "Task Marked Completed");
            response.put("data", task);
        }
        catch (Exception e) {
            response.put("code", 500);
            response.put("message", e.getMessage());
        }

        return response;
    }
}
