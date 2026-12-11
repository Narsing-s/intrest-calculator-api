package com.narsing.interestcalculator;

import java.util.LinkedHashMap;
import java.util.Map;

import org.springframework.stereotype.Service;

@Service
public class InterestCalculatorService {
    public Map<String, Object> simpleInterest(Map<String, Object> request) {
        double principal = number(request, "principal");
        double rate = number(request, "rate");
        double time = number(request, "time");

        validateCommon(principal, rate, time);
        double interest = principal * rate * time / 100.0;
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("principal", principal);
        response.put("rate", rate);
        response.put("time", time);
        response.put("simpleInterest", interest);
        response.put("totalAmount", principal + interest);
        return response;
    }

    public Map<String, Object> compoundInterest(Map<String, Object> request) {
        double principal = number(request, "principal");
        double rate = number(request, "rate");
        double time = number(request, "time");
        Object rawFrequency = request.containsKey("frequency") ? request.get("frequency") : request.get("n");
        if (!(rawFrequency instanceof Number)) {
            throw new ApiValidationException("frequency must be an integer between 1 and 365.");
        }
        double frequencyValue = ((Number) rawFrequency).doubleValue();
        if (!Double.isFinite(frequencyValue) || frequencyValue != Math.rint(frequencyValue)
                || frequencyValue < 1 || frequencyValue > 365) {
            throw new ApiValidationException("frequency must be an integer between 1 and 365.");
        }
        int frequency = (int) frequencyValue;
        validateCommon(principal, rate, time);

        double total = principal * Math.pow(1.0 + (rate / (100.0 * frequency)), frequency * time);
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("principal", principal);
        response.put("rate", rate);
        response.put("time", time);
        response.put("frequency", frequency);
        response.put("compoundInterest", total - principal);
        response.put("totalAmount", total);
        return response;
    }

    private double number(Map<String, Object> request, String field) {
        Object value = request == null ? null : request.get(field);
        if (!(value instanceof Number)) {
            throw new ApiValidationException("principal, rate and time must be finite numbers.");
        }
        double number = ((Number) value).doubleValue();
        if (!Double.isFinite(number)) {
            throw new ApiValidationException("principal, rate and time must be finite numbers.");
        }
        return number;
    }

    private void validateCommon(double principal, double rate, double time) {
        if (principal <= 0 || principal > 1_000_000_000_000d) {
            throw new ApiValidationException("principal must be greater than 0 and no more than 1,000,000,000,000.");
        }
        if (rate < 0 || rate > 100) {
            throw new ApiValidationException("rate must be between 0 and 100.");
        }
        if (time <= 0 || time > 100) {
            throw new ApiValidationException("time must be greater than 0 and no more than 100 years.");
        }
    }
}
