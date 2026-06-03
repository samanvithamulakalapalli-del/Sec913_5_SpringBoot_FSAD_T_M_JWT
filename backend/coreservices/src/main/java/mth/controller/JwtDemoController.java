package mth.controller;

import java.util.HashMap;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import mth.services.JwtService;

@RestController
@RequestMapping("/jwtservice")
public class JwtDemoController {

    @Autowired
    JwtService jwtService;

    @PostMapping("/generate")
    public Object generateToken(@RequestBody Map<String, Object> data)
    {
        Map<String, Object> response = new HashMap<>();

        try {
            Object username = data.get("username");
            Object email = data.get("email");
            Object role = data.get("role");

            if(username == null || email == null || role == null
                    || username.toString().trim().isEmpty()
                    || email.toString().trim().isEmpty()
                    || role.toString().trim().isEmpty()) {
                response.put("code", 400);
                response.put("message", "Username, Email, and Role are required");
                return response;
            }

            Object token = jwtService.generateJWT(username, email, role);
            response.put("code", 200);
            response.put("message", "JWT generated successfully");
            response.put("token", token);
        }
        catch(Exception e) {
            response.put("code", 500);
            response.put("message", e.getMessage());
        }

        return response;
    }

    @PostMapping("/validate")
    public Object validateToken(@RequestBody Map<String, Object> data)
    {
        Map<String, Object> response = new HashMap<>();

        try {
            Object token = data.get("token");

            if(token == null || token.toString().trim().isEmpty()) {
                response.put("code", 400);
                response.put("message", "JWT token is required");
                return response;
            }

            Map<String, Object> payload = jwtService.validateJWT(token.toString());
            response.put("code", 200);
            response.put("message", "Token is valid");
            response.put("username", payload.get("username"));
            response.put("email", payload.get("email"));
            response.put("role", payload.get("role"));
        }
        catch(Exception e) {
            response.put("code", 401);
            response.put("message", "Token validation failed: " + e.getMessage());
        }

        return response;
    }
}
