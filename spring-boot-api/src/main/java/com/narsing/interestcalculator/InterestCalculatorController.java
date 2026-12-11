package com.narsing.interestcalculator;

import java.util.Map;

import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping(produces = MediaType.APPLICATION_JSON_VALUE)
public class InterestCalculatorController {
    private final InterestCalculatorService calculator;

    public InterestCalculatorController(InterestCalculatorService calculator) {
        this.calculator = calculator;
    }

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "ok", "service", "interest-calculator-spring-boot");
    }

    @PostMapping(value = "/api/simple-interest", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<Map<String, Object>> simpleInterest(@RequestBody Map<String, Object> request) {
        return ResponseEntity.ok(calculator.simpleInterest(request));
    }

    @PostMapping(value = "/api/compound-interest", consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<Map<String, Object>> compoundInterest(@RequestBody Map<String, Object> request) {
        return ResponseEntity.ok(calculator.compoundInterest(request));
    }
}
