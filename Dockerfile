FROM node:18-alpine

# Create app directory
WORKDIR /app

# Install Mountebank globally
RUN npm install -g mountebank@2.8.2

# Copy project files
COPY package*.json ./
COPY dynamic-config.js ./
COPY projects ./projects/

# Install dependencies
RUN npm install

# Expose the mountebank control port
EXPOSE 2525

# Start script that runs dynamic config and mountebank
COPY start.sh ./
RUN chmod +x start.sh

CMD ["./start.sh"]