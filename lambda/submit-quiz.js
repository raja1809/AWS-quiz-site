// submit-quiz (Node.js 18.x, CommonJS)
const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const { DynamoDBDocumentClient, PutCommand } = require("@aws-sdk/lib-dynamodb");

const client = new DynamoDBClient({});
const dynamodb = DynamoDBDocumentClient.from(client);

exports.handler = async (event) => {
  console.log("Event:", JSON.stringify(event, null, 2));

  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
    "Content-Type": "application/json",
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 200, headers, body: JSON.stringify({ message: "CORS preflight" }) };
  }

  try {
    const body = JSON.parse(event.body || "{}");
    const required = ["name", "email", "score", "totalQuestions"];
    for (const field of required) {
      if (!Object.prototype.hasOwnProperty.call(body, field)) {
        return { statusCode: 400, headers, body: JSON.stringify({ error: `Missing required field: ${field}` }) };
      }
    }

    const submissionId = `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
    const percentage = Math.round((Number(body.score) / Number(body.totalQuestions)) * 100);

    const item = {
      id: submissionId,
      name: body.name,
      email: body.email,
      age: body.age ?? null,
      phone: body.phone ?? null,
      score: Number(body.score),
      totalQuestions: Number(body.totalQuestions),
      percentage,
      timeTaken: body.timeTaken ?? null,
      answers: Array.isArray(body.answers) ? body.answers : [],
      timestamp: body.timestamp || new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };

    await dynamodb.send(new PutCommand({ TableName: "QuizResults", Item: item }));

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        success: true,
        message: "Quiz submitted successfully",
        submissionId,
        score: item.score,
        totalQuestions: item.totalQuestions,
        percentage,
      }),
    };
  } catch (err) {
    console.error("Error:", err);
    return { statusCode: 500, headers, body: JSON.stringify({ error: "Internal server error", message: err.message }) };
  }
};
