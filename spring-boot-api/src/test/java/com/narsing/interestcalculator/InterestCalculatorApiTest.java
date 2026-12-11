package com.narsing.interestcalculator;

import static org.hamcrest.Matchers.closeTo;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class InterestCalculatorApiTest {
    @Autowired
    private MockMvc mvc;

    @Test
    void healthIsAvailable() throws Exception {
        mvc.perform(get("/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ok"));
    }

    @Test
    void calculatesSimpleInterestWithExistingResponseShape() throws Exception {
        mvc.perform(post("/api/simple-interest").contentType(MediaType.APPLICATION_JSON)
                .content("{\"principal\":10000,\"rate\":5,\"time\":2}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.principal").value(10000))
                .andExpect(jsonPath("$.simpleInterest").value(closeTo(1000.0, 0.000001)))
                .andExpect(jsonPath("$.totalAmount").value(closeTo(11000.0, 0.000001)));
    }

    @Test
    void calculatesCompoundInterestAndAcceptsFrequencyAlias() throws Exception {
        mvc.perform(post("/api/compound-interest").contentType(MediaType.APPLICATION_JSON)
                .content("{\"principal\":10000,\"rate\":5,\"time\":2,\"n\":1}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.frequency").value(1))
                .andExpect(jsonPath("$.compoundInterest").value(closeTo(1025.0, 0.000001)))
                .andExpect(jsonPath("$.totalAmount").value(closeTo(11025.0, 0.000001)));
    }

    @Test
    void rejectsInvalidPrincipalWithCompatibleErrorEnvelope() throws Exception {
        mvc.perform(post("/api/simple-interest").contentType(MediaType.APPLICATION_JSON)
                .content("{\"principal\":0,\"rate\":5,\"time\":2}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("Validation failed"))
                .andExpect(jsonPath("$.message").exists());
    }

    @Test
    void rejectsInvalidCompoundFrequency() throws Exception {
        mvc.perform(post("/api/compound-interest").contentType(MediaType.APPLICATION_JSON)
                .content("{\"principal\":10000,\"rate\":5,\"time\":2,\"frequency\":0}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("Validation failed"));
    }
}
