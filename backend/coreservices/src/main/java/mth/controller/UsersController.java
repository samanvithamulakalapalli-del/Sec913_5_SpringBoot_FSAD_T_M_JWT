package mth.controller;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import mth.models.Menus;
import mth.models.Roles;
import mth.models.Users;
import mth.services.UsersService;

@RestController
@RequestMapping("/authservice")
public class UsersController {

    @Autowired
    UsersService US;

    // SIGNUP

    @PostMapping("/signup")
    public Object signup(@RequestBody Users U)
    {
        return US.signup(U);
    }

    // SIGNIN

    @PostMapping("/signin")
    public Object signin(@RequestBody Map<String, Object> data)
    {
        return US.signin(data);
    }

    // USER INFO

    @GetMapping("/uinfo")
    public Object uinfo(@RequestHeader("Token") String token)
    {
        return US.uinfo(token);
    }

    // GET ROLES

    @GetMapping("/roles")
    public Object roles()
    {
        return US.rolesWithoutToken();
    }

    // ADD ROLE

    @PostMapping("/roles")
    public Object addRole(@RequestBody Roles R)
    {
        return US.addRoleWithoutToken(R);
    }

    // GET MENUS

    @GetMapping("/menus")
    public Object menus(@RequestParam(required = false) Long role)
    {
        return US.menus(role);
    }

    // ADD MENU

    @PostMapping("/menus")
    public Object addMenu(
            @RequestBody Menus M)
    {
        return US.addMenu("", M);
    }

    // ROLE MAPPING

    @PostMapping("/rolesmapping")
    public Object saveRoleMapping(
            @RequestBody Map<String, Object> data)
    {
        return US.saveRoleMapping("", data);
    }

    // TEST

    @GetMapping("/test")
    public String testMethod()
    {
        return "Welcome I'm fine";
    }

    // LIST USERS

    @GetMapping("/listusers")
    public Object listUsers()
    {
        return US.getAllUsers();
    }

    @PutMapping("/updatepassword/{id}")
    public Object updatePassword(@PathVariable Long id, @RequestBody Map<String, Object> data)
    {
        return US.updatePassword(id, data);
    }

    @DeleteMapping("/delete/{id}")
    public Object deleteUser(@PathVariable Long id)
    {
        return US.deleteUser(id);
    }

    // DELETE USERS BY FULLNAME

    @DeleteMapping("/deletebyname/{fullname}")
    public Object deleteUsersByFullname(@PathVariable String fullname)
    {
        return US.deleteUsersByFullname(fullname);
    }
}
