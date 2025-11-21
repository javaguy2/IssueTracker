package com.example.issuetracker.web;

import com.example.issuetracker.model.Issue;
import com.example.issuetracker.model.IssueStatus;
import com.example.issuetracker.service.IssueService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/issues")
@CrossOrigin(origins = "*")
public class IssueController {

    private final IssueService issueService;

    public IssueController(IssueService issueService) {
        this.issueService = issueService;
    }

    @GetMapping
    public List<Issue> all() {
        return issueService.getAllIssues();
    }

    @GetMapping("/{id}")
    public Issue one(@PathVariable long id) {
        return issueService.getIssue(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Issue create(@Valid @RequestBody CreateIssueRequest request) {
        return issueService.createIssue(request);
    }

    @PutMapping("/{id}")
    public Issue update(@PathVariable long id, @Valid @RequestBody UpdateIssueRequest request) {
        return issueService.updateIssue(id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable long id) {
        issueService.deleteIssue(id);
    }

    @GetMapping("/statuses")
    public IssueStatus[] statuses() {
        return IssueStatus.values();
    }
}
