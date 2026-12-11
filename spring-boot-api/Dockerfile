FROM maven:3.9.9-eclipse-temurin-17 AS build
WORKDIR /workspace
COPY spring-boot-api/pom.xml ./pom.xml
COPY spring-boot-api/src ./src
RUN mvn -B -DskipTests package

FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=build /workspace/target/interest-calculator-independent.jar app.jar
ENV PORT=8080
EXPOSE 8080
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75.0", "-jar", "/app/app.jar"]
