# Multi-stage Dockerfile for BiteBuddy Spring Boot backend on Render
FROM maven:3.9.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn dependency:go-offline -B
COPY src ./src
RUN mvn clean package -DskipTests -B

FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /app/target/bitebuddy-backend-*.jar app.jar
ENV PORT=8080
EXPOSE 8080
# Uses Render's injected PORT environment variable (defaults to 8080 locally)
ENTRYPOINT ["sh", "-c", "java -Dserver.port=${PORT} -jar app.jar"]
