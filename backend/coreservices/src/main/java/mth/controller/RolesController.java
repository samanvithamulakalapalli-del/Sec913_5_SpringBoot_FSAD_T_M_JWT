package mth.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import mth.models.Roles;
import mth.services.RolesService;

@RestController
@RequestMapping("/roles")
public class RolesController {

    @Autowired
    private RolesService RS;

    @PostMapping("/add")
    public Roles addRole(@RequestBody Roles role){

        System.out.println(role.getRolename());

        return RS.addRole(role);
    }

    @GetMapping("/all")
    public List<Roles> getRoles(){

        return RS.getRoles();
    }
}