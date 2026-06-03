package mth.controller;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import mth.models.Tasks;
import mth.services.TasksService;

@RestController
@RequestMapping("/tasks")
public class TasksController {

    @Autowired
    TasksService TS;

    // ADD TASK

    @PostMapping("/add")
    public Object addTask(@RequestBody Tasks T)
    {
        return TS.addTask(T);
    }

    // LIST TASKS

    @GetMapping("/list")
    public Object listTasks()
    {
        return TS.listTasks();
    }

    @GetMapping("/assigned")
    public Object listAssignedTasks(
            @RequestParam(required = false) Long userId,
            @RequestParam(required = false) String fullname)
    {
        return TS.listAssignedTasks(userId, fullname);
    }

    // DELETE TASK

    @DeleteMapping("/delete/{id}")
    public Object deleteTask(@PathVariable Long id)
    {
        return TS.deleteTask(id);
    }

    // ASSIGN TASK

    @PostMapping("/assign")
    public Object assignTask(@RequestBody Map<String,Object> data)
    {
        return TS.assignTask(data);
    }

    @PutMapping("/complete/{id}")
    public Object completeTask(@PathVariable Long id)
    {
        return TS.completeTask(id);
    }
}
