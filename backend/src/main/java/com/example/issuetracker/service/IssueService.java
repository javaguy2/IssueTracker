package com.example.issuetracker.service;

import com.example.issuetracker.model.Issue;
import com.example.issuetracker.model.IssueStatus;
import com.example.issuetracker.web.CreateIssueRequest;
import com.example.issuetracker.web.UpdateIssueRequest;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

@Service
public class IssueService {
    private final Map<Long, Issue> issues = new ConcurrentHashMap<>();
    private final AtomicLong idGenerator = new AtomicLong(1);

    public List<Issue> getAllIssues() {
        return new ArrayList<>(issues.values());
    }

    public Issue getIssue(long id) {
        Issue issue = issues.get(id);
        if (issue == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Issue not found");
        }
        return issue;
    }

    public Issue createIssue(CreateIssueRequest request) {
        long id = idGenerator.getAndIncrement();
        Instant now = Instant.now();
        Issue issue = new Issue(
                id,
                request.getTitle(),
                request.getDescription(),
                request.getReporter(),
                request.getAssignee(),
                IssueStatus.NEW,
                now,
                now
        );
        issues.put(id, issue);
        return issue;
    }

    public Issue updateIssue(long id, UpdateIssueRequest request) {
        Issue existing = getIssue(id);
        existing.setTitle(request.getTitle());
        existing.setDescription(request.getDescription());
        existing.setStatus(request.getStatus());
        existing.setAssignee(request.getAssignee());
        existing.setUpdatedAt(Instant.now());
        return existing;
    }

    public void deleteIssue(long id) {
        if (issues.remove(id) == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Issue not found");
        }
    }
}
