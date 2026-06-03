package mth.services;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import mth.models.Roles;
import mth.repository.RolesRepository;

@Service
public class RolesService {

    @Autowired
    private RolesRepository RR;

    public Roles addRole(Roles role){

        return RR.save(role);
    }

    public List<Roles> getRoles(){

        return RR.findAll();
    }
}