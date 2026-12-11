FROM maven:3.9.6-eclipse-temurin-17 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn dependency:go-offline -B
COPY src ./src
RUN mvn package -DskipTests && \
    cp target/upsc-newshub-backend-*.jar target/app.jar && \
    java -Djarmode=tools -jar target/app.jar extract --destination target/extracted

FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=build /app/target/extracted/lib ./lib
COPY --from=build /app/target/extracted/app.jar ./app.jar
EXPOSE 8080
# -XX:TieredStopAtLevel=1 avoids C2 JIT contention on constrained CPUs (e.g. Render 0.1 vCPU),
# cutting cold-start time significantly; extracted layout avoids nested fat-JAR scanning at boot.
ENTRYPOINT ["java", "-XX:+UseContainerSupport", "-XX:MaxRAMPercentage=75.0", "-Xss512k", "-XX:TieredStopAtLevel=1", "-Dspring.jmx.enabled=false", "-jar", "app.jar"]
