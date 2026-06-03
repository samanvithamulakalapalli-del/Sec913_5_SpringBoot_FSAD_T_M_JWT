package mth.services;

import java.util.HashMap;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.transaction.Transactional;

import mth.models.Menus;
import mth.models.Roles;
import mth.models.Users;
import mth.repository.UsersRepository;

@Service
public class UsersService {

    @Autowired
    UsersRepository UR;

    @PersistenceContext
    EntityManager EM;

    // SIGNUP

    public Object signup(Users U)
    {
        Map<String, Object> response = new HashMap<>();

        try
        {
            UR.save(U);

            response.put("code", 200);
            response.put("message", "Signup Success");

        }
        catch(Exception e)
        {
            response.put("code", 500);
            response.put("message", e.getMessage());
        }

        return response;
    }

    // SIGNIN

public Object signin(Map<String, Object> data)
{
    Map<String, Object> response = new HashMap<>();

    try
    {
        if(data.get("email") == null || data.get("password") == null)
        {
            response.put("code", 400);
            response.put("message", "Email or Password Missing");

            return response;
        }

        String email = data.get("email").toString();
        String password = data.get("password").toString();

        Users result = UR.findByEmailAndPassword(email, password);

        if(result != null)
        {
            response.put("code", 200);
            response.put("message", "Login Success");
            response.put("id", result.getId());
            response.put("fullname", result.getFullname());
            response.put("email", result.getEmail());
            response.put("role", result.getRole());
            response.put("status", result.getStatus());
        }
        else
        {
            response.put("code", 401);
            response.put("message", "Invalid Credentials");
        }

    }
    catch(Exception e)
    {
        response.put("code", 500);
        response.put("message", e.getMessage());
    }

    return response;
}
    // USER INFO

    public Object uinfo(String token)
    {
        Map<String, Object> response = new HashMap<>();

        response.put("message", "User Info");

        return response;
    }

    // GET ROLES

    public Object rolesWithoutToken()
    {
        return EM.createQuery("from Roles").getResultList();
    }

    // ADD ROLE

    @Transactional
    public Object addRoleWithoutToken(Roles R)
    {
        Map<String, Object> response = new HashMap<>();

        try
        {
            String roleName = R.getRolename() == null ? "" : R.getRolename().trim();

            if(roleName.isEmpty())
            {
                response.put("code", 400);
                response.put("message", "Role name is required");
                return response;
            }

            Long existingCount = (Long) EM.createQuery(
                    "select count(R) from Roles R where lower(R.rolename)=lower(:rolename)")
                    .setParameter("rolename", roleName)
                    .getSingleResult();

            if(existingCount > 0)
            {
                response.put("code", 409);
                response.put("message", "Role already exists");
                return response;
            }

            if(R.getRole() == null)
            {
                Long nextRoleId = (Long) EM.createQuery("select coalesce(max(R.role), 0) + 1 from Roles R")
                        .getSingleResult();
                R.setRole(nextRoleId);
            }

            R.setRolename(roleName);
            EM.persist(R);
            EM.flush();

            response.put("code", 200);
            response.put("message", "Role Added Successfully");

        }
        catch(Exception e)
        {
            response.put("code", 500);
            response.put("message", e.getMessage());
        }

        return response;
    }

    // MENUS

    public Object menus(Long role)
    {
        if(role != null)
        {
            return UR.getMenus(role);
        }

        return EM.createQuery("from Menus").getResultList();
    }

    // ADD MENU

    @Transactional
    public Object addMenu(String token, Menus M)
    {
        Map<String, Object> response = new HashMap<>();

        try
        {
            String menuName = M.getMenu() == null ? "" : M.getMenu().trim();

            if(menuName.isEmpty())
            {
                response.put("code", 400);
                response.put("message", "Menu name is required");
                return response;
            }

            Long existingCount = (Long) EM.createQuery(
                    "select count(M) from Menus M where lower(M.menu)=lower(:menu)")
                    .setParameter("menu", menuName)
                    .getSingleResult();

            if(existingCount > 0)
            {
                response.put("code", 409);
                response.put("message", "Menu already exists");
                return response;
            }

            if(M.getMid() == null)
            {
                Long nextMenuId = (Long) EM.createQuery("select coalesce(max(M.mid), 0) + 1 from Menus M")
                        .getSingleResult();
                M.setMid(nextMenuId);
            }

            M.setMenu(menuName);
            if(M.getIcon() == null || M.getIcon().trim().isEmpty())
            {
                M.setIcon("dashboard.png");
            }

            EM.persist(M);
            EM.flush();

            response.put("code", 200);
            response.put("message", "Menu Added");

        }
        catch(Exception e)
        {
            response.put("code", 500);
            response.put("message", e.getMessage());
        }

        return response;
    }

    // ROLE MAPPING

    public Object saveRoleMapping(String token, Map<String, Object> data)
    {
        Map<String, Object> response = new HashMap<>();

        response.put("code", 200);
        response.put("message", "Mapping Saved");

        return response;
    }

    // GET ALL USERS

    public List<Map<String, Object>> getAllUsers()
    {
        List<Map<String, Object>> users = new ArrayList<>();

        for(Users user : UR.findAll())
        {
            Map<String, Object> userData = new LinkedHashMap<>();
            userData.put("id", user.getId());
            userData.put("fullname", user.getFullname());
            userData.put("phone", user.getPhone());
            userData.put("email", user.getEmail());
            userData.put("role", user.getRole());
            userData.put("status", user.getStatus());

            users.add(userData);
        }

        return users;
    }

    public Object updatePassword(Long id, Map<String, Object> data)
    {
        Map<String, Object> response = new HashMap<>();

        try
        {
            Object passwordValue = data.get("password");
            String password = passwordValue == null ? "" : passwordValue.toString().trim();

            if(password.isEmpty())
            {
                response.put("code", 400);
                response.put("message", "Password is required");
                return response;
            }

            Users user = UR.findById(id).orElse(null);

            if(user == null)
            {
                response.put("code", 404);
                response.put("message", "User Not Found");
                return response;
            }

            user.setPassword(password);
            UR.save(user);

            response.put("code", 200);
            response.put("message", "Password Updated Successfully");
        }
        catch(Exception e)
        {
            response.put("code", 500);
            response.put("message", e.getMessage());
        }

        return response;
    }

    public Object deleteUser(Long id)
    {
        Map<String, Object> response = new HashMap<>();

        try
        {
            if(!UR.existsById(id))
            {
                response.put("code", 404);
                response.put("message", "User Not Found");
                return response;
            }

            UR.deleteById(id);
            response.put("code", 200);
            response.put("message", "User Deleted Successfully");
        }
        catch(Exception e)
        {
            response.put("code", 500);
            response.put("message", e.getMessage());
        }

        return response;
    }

    // DELETE USERS BY FULLNAME

    public Object deleteUsersByFullname(String fullname)
    {
        Map<String, Object> response = new HashMap<>();

        try
        {
            List<Users> usersToDelete = UR.findByFullname(fullname);

            if(usersToDelete.isEmpty())
            {
                response.put("code", 404);
                response.put("message", "No users found with name: " + fullname);
            }
            else
            {
                UR.deleteAll(usersToDelete);
                response.put("code", 200);
                response.put("message", "Deleted " + usersToDelete.size() + " user(s) with name: " + fullname);
            }
        }
        catch(Exception e)
        {
            response.put("code", 500);
            response.put("message", e.getMessage());
        }

        return response;
    }
}
