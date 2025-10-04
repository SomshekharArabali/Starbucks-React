# AWS Deployment Guide

Complete guide to deploy the Starbucks Clone application on AWS using various services.

## Table of Contents
1. [Architecture Overview](#architecture-overview)
2. [Prerequisites](#prerequisites)
3. [Deployment Options](#deployment-options)
4. [Option 1: EC2 Deployment](#option-1-ec2-deployment)
5. [Option 2: Elastic Beanstalk](#option-2-elastic-beanstalk)
6. [Option 3: ECS with Fargate](#option-3-ecs-with-fargate)
7. [Database Setup](#database-setup)
8. [CDN and Static Assets](#cdn-and-static-assets)
9. [Domain and SSL](#domain-and-ssl)
10. [Monitoring and Logging](#monitoring-and-logging)
11. [Cost Optimization](#cost-optimization)

## Architecture Overview

\`\`\`
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   CloudFront    │    │   Application    │    │    MongoDB      │
│     (CDN)       │────│  Load Balancer   │────│    Atlas        │
└─────────────────┘    └──────────────────┘    └─────────────────┘
                                │
                       ┌────────┴────────┐
                       │                 │
                ┌──────▼──────┐   ┌──────▼──────┐
                │   Frontend  │   │   Backend   │
                │   (React)   │   │  (Node.js)  │
                └─────────────┘   └─────────────┘
\`\`\`

## Prerequisites

### AWS Account Setup
1. Create AWS account at [aws.amazon.com](https://aws.amazon.com)
2. Install AWS CLI:
\`\`\`bash
# macOS
brew install awscli

# Windows
choco install awscli

# Linux
sudo apt-get install awscli
\`\`\`

3. Configure AWS CLI:
\`\`\`bash
aws configure
# Enter your Access Key ID, Secret Access Key, Region, and Output format
\`\`\`

### Required Tools
- **Docker** (for containerized deployment)
- **Node.js** (v14+)
- **Git**

## Deployment Options

### Comparison Table

| Service | Complexity | Cost | Scalability | Management |
|---------|------------|------|-------------|------------|
| EC2 | Medium | Low | Manual | Full Control |
| Elastic Beanstalk | Low | Medium | Auto | Managed |
| ECS Fargate | High | Medium | Auto | Container-based |

## Option 1: EC2 Deployment

### Step 1: Launch EC2 Instance

1. **Create EC2 Instance:**
\`\`\`bash
# Launch Ubuntu 20.04 LTS instance
aws ec2 run-instances \
  --image-id ami-0c02fb55956c7d316 \
  --instance-type t3.medium \
  --key-name your-key-pair \
  --security-group-ids sg-your-security-group \
  --subnet-id subnet-your-subnet
\`\`\`

2. **Security Group Configuration:**
\`\`\`bash
# Allow HTTP (80), HTTPS (443), SSH (22), and custom ports
aws ec2 authorize-security-group-ingress \
  --group-id sg-your-security-group \
  --protocol tcp \
  --port 80 \
  --cidr 0.0.0.0/0

aws ec2 authorize-security-group-ingress \
  --group-id sg-your-security-group \
  --protocol tcp \
  --port 443 \
  --cidr 0.0.0.0/0

aws ec2 authorize-security-group-ingress \
  --group-id sg-your-security-group \
  --protocol tcp \
  --port 22 \
  --cidr your-ip/32
\`\`\`

### Step 2: Server Setup

1. **Connect to Instance:**
\`\`\`bash
ssh -i your-key.pem ubuntu@your-ec2-public-ip
\`\`\`

2. **Install Dependencies:**
\`\`\`bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_16.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PM2 for process management
sudo npm install -g pm2

# Install Nginx
sudo apt install nginx -y

# Install Git
sudo apt install git -y
\`\`\`

### Step 3: Deploy Application

1. **Clone Repository:**
\`\`\`bash
cd /home/ubuntu
git clone your-repository-url
cd starbucks-fullstack
\`\`\`

2. **Install Dependencies:**
\`\`\`bash
# Install server dependencies
cd server
npm install --production

# Install client dependencies and build
cd ../client
npm install
npm run build
\`\`\`

3. **Environment Configuration:**
\`\`\`bash
# Create server environment file
cd ../server
sudo nano .env
\`\`\`

Add production environment variables:
\`\`\`env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/starbucks
JWT_SECRET=your-production-jwt-secret
CLIENT_URL=https://yourdomain.com
STRIPE_SECRET_KEY=sk_live_your_stripe_secret
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
\`\`\`

4. **Start Application with PM2:**
\`\`\`bash
# Start backend
cd server
pm2 start index.js --name "starbucks-api"

# Save PM2 configuration
pm2 save
pm2 startup
\`\`\`

### Step 4: Configure Nginx

1. **Create Nginx Configuration:**
\`\`\`bash
sudo nano /etc/nginx/sites-available/starbucks
\`\`\`

\`\`\`nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    # Serve React build files
    location / {
        root /home/ubuntu/starbucks-fullstack/client/build;
        index index.html index.htm;
        try_files $uri $uri/ /index.html;
    }

    # Proxy API requests to backend
    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Handle static assets
    location /static {
        root /home/ubuntu/starbucks-fullstack/client/build;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
\`\`\`

2. **Enable Site:**
\`\`\`bash
sudo ln -s /etc/nginx/sites-available/starbucks /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
\`\`\`

### Step 5: SSL Certificate

1. **Install Certbot:**
\`\`\`bash
sudo apt install certbot python3-certbot-nginx -y
\`\`\`

2. **Obtain SSL Certificate:**
\`\`\`bash
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
\`\`\`

## Option 2: Elastic Beanstalk

### Step 1: Prepare Application

1. **Create Deployment Package:**
\`\`\`bash
# Create server deployment package
cd server
zip -r ../starbucks-api.zip . -x "node_modules/*" ".env"

# Create client build
cd ../client
npm run build
cd build
zip -r ../../starbucks-frontend.zip .
\`\`\`

2. **Create .ebextensions Configuration:**
\`\`\`bash
mkdir .ebextensions
\`\`\`

Create `.ebextensions/01_environment.config`:
\`\`\`yaml
option_settings:
  aws:elasticbeanstalk:application:environment:
    NODE_ENV: production
    PORT: 8080
  aws:elasticbeanstalk:container:nodejs:
    NodeCommand: "npm start"
    NodeVersion: 16.14.0
\`\`\`

### Step 2: Deploy Backend

1. **Create Elastic Beanstalk Application:**
\`\`\`bash
# Install EB CLI
pip install awsebcli

# Initialize EB application
cd server
eb init starbucks-api --region us-east-1 --platform node.js

# Create environment
eb create production --instance-type t3.medium
\`\`\`

2. **Configure Environment Variables:**
\`\`\`bash
eb setenv NODE_ENV=production \
  MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/starbucks \
  JWT_SECRET=your-production-jwt-secret \
  STRIPE_SECRET_KEY=sk_live_your_stripe_secret
\`\`\`

### Step 3: Deploy Frontend

1. **Create S3 Bucket:**
\`\`\`bash
aws s3 mb s3://your-starbucks-frontend-bucket --region us-east-1
\`\`\`

2. **Configure S3 for Static Website:**
\`\`\`bash
aws s3 website s3://your-starbucks-frontend-bucket \
  --index-document index.html \
  --error-document index.html
\`\`\`

3. **Upload Build Files:**
\`\`\`bash
cd client/build
aws s3 sync . s3://your-starbucks-frontend-bucket --delete
\`\`\`

4. **Set Bucket Policy:**
\`\`\`json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadGetObject",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::your-starbucks-frontend-bucket/*"
    }
  ]
}
\`\`\`

## Option 3: ECS with Fargate

### Step 1: Create Docker Images

1. **Backend Dockerfile:**
\`\`\`dockerfile
# server/Dockerfile
FROM node:16-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 5000

CMD ["npm", "start"]
\`\`\`

2. **Frontend Dockerfile:**
\`\`\`dockerfile
# client/Dockerfile
FROM node:16-alpine as build

WORKDIR /app
COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
\`\`\`

3. **Nginx Configuration for Frontend:**
\`\`\`nginx
# client/nginx.conf
events {
    worker_connections 1024;
}

http {
    include /etc/nginx/mime.types;
    default_type application/octet-stream;

    server {
        listen 80;
        server_name localhost;
        root /usr/share/nginx/html;
        index index.html;

        location / {
            try_files $uri $uri/ /index.html;
        }

        location /static {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }
}
\`\`\`

### Step 2: Build and Push Images

1. **Create ECR Repositories:**
\`\`\`bash
aws ecr create-repository --repository-name starbucks-api
aws ecr create-repository --repository-name starbucks-frontend
\`\`\`

2. **Build and Push Images:**
\`\`\`bash
# Get login token
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin your-account-id.dkr.ecr.us-east-1.amazonaws.com

# Build and push backend
cd server
docker build -t starbucks-api .
docker tag starbucks-api:latest your-account-id.dkr.ecr.us-east-1.amazonaws.com/starbucks-api:latest
docker push your-account-id.dkr.ecr.us-east-1.amazonaws.com/starbucks-api:latest

# Build and push frontend
cd ../client
docker build -t starbucks-frontend .
docker tag starbucks-frontend:latest your-account-id.dkr.ecr.us-east-1.amazonaws.com/starbucks-frontend:latest
docker push your-account-id.dkr.ecr.us-east-1.amazonaws.com/starbucks-frontend:latest
\`\`\`

### Step 3: Create ECS Cluster

1. **Create Cluster:**
\`\`\`bash
aws ecs create-cluster --cluster-name starbucks-cluster
\`\`\`

2. **Create Task Definition:**
\`\`\`json
{
  "family": "starbucks-app",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "512",
  "memory": "1024",
  "executionRoleArn": "arn:aws:iam::your-account:role/ecsTaskExecutionRole",
  "containerDefinitions": [
    {
      "name": "starbucks-api",
      "image": "your-account-id.dkr.ecr.us-east-1.amazonaws.com/starbucks-api:latest",
      "portMappings": [
        {
          "containerPort": 5000,
          "protocol": "tcp"
        }
      ],
      "environment": [
        {
          "name": "NODE_ENV",
          "value": "production"
        }
      ],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "/ecs/starbucks-app",
          "awslogs-region": "us-east-1",
          "awslogs-stream-prefix": "ecs"
        }
      }
    }
  ]
}
\`\`\`

3. **Create Service:**
\`\`\`bash
aws ecs create-service \
  --cluster starbucks-cluster \
  --service-name starbucks-service \
  --task-definition starbucks-app:1 \
  --desired-count 2 \
  --launch-type FARGATE \
  --network-configuration "awsvpcConfiguration={subnets=[subnet-12345,subnet-67890],securityGroups=[sg-abcdef],assignPublicIp=ENABLED}"
\`\`\`

## Database Setup

### MongoDB Atlas (Recommended)

1. **Create Cluster:**
   - Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
   - Create a new cluster
   - Choose AWS as cloud provider
   - Select same region as your application

2. **Configure Network Access:**
   - Add your application's IP addresses
   - For EC2: Add instance IP
   - For ECS: Add NAT Gateway IPs

3. **Create Database User:**
   - Create user with read/write permissions
   - Use strong password

4. **Get Connection String:**
   \`\`\`
   mongodb+srv://username:password@cluster.mongodb.net/starbucks?retryWrites=true&w=majority
   \`\`\`

### Alternative: DocumentDB

1. **Create DocumentDB Cluster:**
\`\`\`bash
aws docdb create-db-cluster \
  --db-cluster-identifier starbucks-docdb \
  --engine docdb \
  --master-username admin \
  --master-user-password your-password \
  --vpc-security-group-ids sg-your-security-group
\`\`\`

## CDN and Static Assets

### CloudFront Setup

1. **Create CloudFront Distribution:**
\`\`\`bash
aws cloudfront create-distribution --distribution-config file://distribution-config.json
\`\`\`

2. **Distribution Configuration:**
\`\`\`json
{
  "CallerReference": "starbucks-cdn-2023",
  "Comment": "Starbucks Clone CDN",
  "DefaultRootObject": "index.html",
  "Origins": {
    "Quantity": 2,
    "Items": [
      {
        "Id": "S3-starbucks-frontend",
        "DomainName": "your-starbucks-frontend-bucket.s3.amazonaws.com",
        "S3OriginConfig": {
          "OriginAccessIdentity": ""
        }
      },
      {
        "Id": "ALB-starbucks-api",
        "DomainName": "your-alb-domain.us-east-1.elb.amazonaws.com",
        "CustomOriginConfig": {
          "HTTPPort": 80,
          "HTTPSPort": 443,
          "OriginProtocolPolicy": "https-only"
        }
      }
    ]
  },
  "DefaultCacheBehavior": {
    "TargetOriginId": "S3-starbucks-frontend",
    "ViewerProtocolPolicy": "redirect-to-https",
    "MinTTL": 0,
    "ForwardedValues": {
      "QueryString": false,
      "Cookies": {
        "Forward": "none"
      }
    }
  },
  "CacheBehaviors": {
    "Quantity": 1,
    "Items": [
      {
        "PathPattern": "/api/*",
        "TargetOriginId": "ALB-starbucks-api",
        "ViewerProtocolPolicy": "https-only",
        "MinTTL": 0,
        "ForwardedValues": {
          "QueryString": true,
          "Headers": {
            "Quantity": 1,
            "Items": ["Authorization"]
          }
        }
      }
    ]
  },
  "Enabled": true,
  "PriceClass": "PriceClass_100"
}
\`\`\`

## Domain and SSL

### Route 53 Setup

1. **Create Hosted Zone:**
\`\`\`bash
aws route53 create-hosted-zone --name yourdomain.com --caller-reference $(date +%s)
\`\`\`

2. **Create Records:**
\`\`\`bash
# A record pointing to CloudFront
aws route53 change-resource-record-sets --hosted-zone-id Z123456789 --change-batch file://change-batch.json
\`\`\`

### SSL Certificate

1. **Request Certificate:**
\`\`\`bash
aws acm request-certificate \
  --domain-name yourdomain.com \
  --subject-alternative-names www.yourdomain.com \
  --validation-method DNS
\`\`\`

2. **Validate Certificate:**
   - Add DNS validation records to Route 53
   - Wait for validation to complete

## Monitoring and Logging

### CloudWatch Setup

1. **Create Log Groups:**
\`\`\`bash
aws logs create-log-group --log-group-name /aws/ec2/starbucks-api
aws logs create-log-group --log-group-name /aws/ecs/starbucks-app
\`\`\`

2. **Create Alarms:**
\`\`\`bash
# High CPU alarm
aws cloudwatch put-metric-alarm \
  --alarm-name "Starbucks-HighCPU" \
  --alarm-description "Alarm when CPU exceeds 80%" \
  --metric-name CPUUtilization \
  --namespace AWS/EC2 \
  --statistic Average \
  --period 300 \
  --threshold 80 \
  --comparison-operator GreaterThanThreshold \
  --evaluation-periods 2
\`\`\`

### Application Monitoring

1. **Install CloudWatch Agent:**
\`\`\`bash
# On EC2 instance
wget https://s3.amazonaws.com/amazoncloudwatch-agent/amazon_linux/amd64/latest/amazon-cloudwatch-agent.rpm
sudo rpm -U ./amazon-cloudwatch-agent.rpm
\`\`\`

2. **Configure Agent:**
\`\`\`json
{
  "logs": {
    "logs_collected": {
      "files": {
        "collect_list": [
          {
            "file_path": "/home/ubuntu/starbucks-fullstack/server/logs/app.log",
            "log_group_name": "/aws/ec2/starbucks-api",
            "log_stream_name": "{instance_id}"
          }
        ]
      }
    }
  },
  "metrics": {
    "namespace": "Starbucks/Application",
    "metrics_collected": {
      "cpu": {
        "measurement": ["cpu_usage_idle", "cpu_usage_iowait"],
        "metrics_collection_interval": 60
      },
      "disk": {
        "measurement": ["used_percent"],
        "metrics_collection_interval": 60,
        "resources": ["*"]
      },
      "mem": {
        "measurement": ["mem_used_percent"],
        "metrics_collection_interval": 60
      }
    }
  }
}
\`\`\`

## Cost Optimization

### Estimated Monthly Costs

| Service | Configuration | Estimated Cost |
|---------|---------------|----------------|
| EC2 t3.medium | 1 instance | $30-40 |
| RDS t3.micro | MongoDB alternative | $15-20 |
| S3 | Static hosting | $1-5 |
| CloudFront | CDN | $1-10 |
| Route 53 | DNS | $0.50 |
| **Total** | | **$47-75** |

### Cost Optimization Tips

1. **Use Reserved Instances:**
   - Save up to 75% on EC2 costs
   - Commit to 1-3 year terms

2. **Auto Scaling:**
   - Scale based on demand
   - Use Application Load Balancer

3. **S3 Intelligent Tiering:**
   - Automatically move objects to cheaper storage classes

4. **CloudWatch Monitoring:**
   - Set up billing alerts
   - Monitor unused resources

### Auto Scaling Configuration

\`\`\`bash
# Create Auto Scaling Group
aws autoscaling create-auto-scaling-group \
  --auto-scaling-group-name starbucks-asg \
  --launch-template LaunchTemplateName=starbucks-template,Version=1 \
  --min-size 1 \
  --max-size 5 \
  --desired-capacity 2 \
  --target-group-arns arn:aws:elasticloadbalancing:us-east-1:123456789:targetgroup/starbucks-tg/1234567890123456 \
  --health-check-type ELB \
  --health-check-grace-period 300
\`\`\`

## Deployment Automation

### GitHub Actions Workflow

Create `.github/workflows/deploy.yml`:
\`\`\`yaml
name: Deploy to AWS

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v2
    
    - name: Configure AWS credentials
      uses: aws-actions/configure-aws-credentials@v1
      with:
        aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
        aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
        aws-region: us-east-1
    
    - name: Build and deploy backend
      run: |
        cd server
        zip -r ../starbucks-api.zip . -x "node_modules/*"
        aws s3 cp ../starbucks-api.zip s3://your-deployment-bucket/
        aws elasticbeanstalk create-application-version \
          --application-name starbucks-api \
          --version-label ${{ github.sha }} \
          --source-bundle S3Bucket=your-deployment-bucket,S3Key=starbucks-api.zip
        aws elasticbeanstalk update-environment \
          --environment-name production \
          --version-label ${{ github.sha }}
    
    - name: Build and deploy frontend
      run: |
        cd client
        npm ci
        npm run build
        aws s3 sync build/ s3://your-starbucks-frontend-bucket --delete
        aws cloudfront create-invalidation \
          --distribution-id ${{ secrets.CLOUDFRONT_DISTRIBUTION_ID }} \
          --paths "/*"
\`\`\`

## Troubleshooting

### Common Issues

1. **502 Bad Gateway:**
   - Check if backend service is running
   - Verify security group rules
   - Check application logs

2. **CORS Errors:**
   - Update CLIENT_URL environment variable
   - Check CloudFront cache behaviors

3. **Database Connection Issues:**
   - Verify MongoDB Atlas IP whitelist
   - Check connection string format
   - Ensure network connectivity

4. **SSL Certificate Issues:**
   - Verify DNS validation records
   - Check certificate status in ACM
   - Ensure CloudFront uses correct certificate

### Monitoring Commands

\`\`\`bash
# Check EC2 instance status
aws ec2 describe-instances --instance-ids i-1234567890abcdef0

# Check ECS service status
aws ecs describe-services --cluster starbucks-cluster --services starbucks-service

# Check CloudFront distribution
aws cloudfront get-distribution --id E1234567890ABC

# View logs
aws logs tail /aws/ec2/starbucks-api --follow
\`\`\`

This completes the AWS deployment guide. Choose the deployment option that best fits your needs and budget.
