# Online Quiz Website (AWS Free Tier)

A simple serverless quiz app:
- **Frontend**: HTML/CSS/JS on **S3 Static Website Hosting**
- **API**: **API Gateway** → **Lambda** (Node.js 18)
- **DB**: **DynamoDB** (store results & leaderboard)


Quick Start
1) DynamoDB

Table name: QuizResults

Partition key: id (String)

On-demand capacity (free tier friendly)

2) IAM Role for Lambda

Create role QuizLambdaRole (trusted entity: Lambda)

Attach:

AWSLambdaBasicExecutionRole

AmazonDynamoDBFullAccess (for demos; in prod, scope to table)

3) Lambdas

Create two functions (Node.js 18, use existing role QuizLambdaRole):

submit-quiz

Code: lambda/submit-quiz/index.js

get-leaderboard

Code: lambda/get-leaderboard/index.js

If inline editor complains about missing @aws-sdk/* modules:

run npm i inside each lambda folder

zip index.js + node_modules

upload zip to the function

4) API Gateway (REST)

Create API QuizAPI (Regional)

Resource /submit-quiz → Method POST → Integration: Lambda Proxy to submit-quiz

Resource /leaderboard → Method GET → Integration: Lambda Proxy to get-leaderboard

Enable CORS on both resources (GET/POST/OPTIONS, * origin)

Deploy to stage dev

Copy the Invoke URL, e.g. https://{api-id}.execute-api.{region}.amazonaws.com/dev

5) Frontend (S3)

Create bucket (unique name), uncheck Block all public access

Bucket policy (public read for objects)

Enable Static website hosting, Index: index.html

Open frontend/index.html and set:

const API_BASE_URL = 'https://{api-id}.execute-api.{region}.amazonaws.com/dev';


Upload index.html to the bucket

Visit the Bucket website endpoint URL

6) Test

Fill the form, take quiz, submit

Click View Leaderboard

Check DynamoDB items + CloudWatch Logs for both Lambdas