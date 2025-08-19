// get-leaderboard (Node.js 18.x, CommonJS)
const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const { DynamoDBDocumentClient, ScanCommand } = require("@aws-sdk/lib-dynamodb");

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
    const result = await dynamodb.send(new ScanCommand({ TableName: "QuizResults" }));
    let leaderboard = result.Items || [];

    leaderboard.sort((a, b) => {
      if ((b.percentage ?? 0) !== (a.percentage ?? 0)) return (b.percentage ?? 0) - (a.percentage ?? 0);
      if (a.timeTaken != null && b.timeTaken != null) return a.timeTaken - b.timeTaken;
      return new Date(b.timestamp || 0) - new Date(a.timestamp || 0);
    });

    leaderboard = leaderboard.slice(0, 10).map((item, i) => ({
      rank: i + 1,
      name: item.name,
      email: item.email,
      score: item.score,
      totalQuestions: item.totalQuestions,
      percentage: item.percentage,
      timeTaken: item.timeTaken,
      timestamp: item.timestamp
    }));

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ success: true, leaderboard, totalEntries: (result.Items || []).length })
    };
  } catch (err) {
    console.error("Error:", err);
    return { statusCode: 500, headers, body: JSON.stringify({ error: "Internal server error", message: err.message }) };
  }
};
