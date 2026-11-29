import dotenv from 'dotenv';
dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || '8000', 10),
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/sehatroute',
  dataMode: process.env.DATA_MODE || 'SIMULATED',
  environment: process.env.ENVIRONMENT || 'development',
  corsOrigins: (process.env.CORS_ORIGINS || 'http://localhost:5173,http://localhost:3000').split(','),
  
  // Bedrock Configuration
  bedrockEnabled: process.env.BEDROCK_ENABLED === 'true',
  bedrockModelId: process.env.BEDROCK_MODEL_ID || 'apac.amazon.nova-lite-v1:0',
  awsRegion: process.env.AWS_REGION || 'ap-south-1',

  // Authentication
  cognitoUserPoolId: process.env.COGNITO_USER_POOL_ID || '',
  cognitoClientId: process.env.COGNITO_CLIENT_ID || '',
  allowDemoAuth: process.env.ALLOW_DEMO_AUTH !== 'false',
};
