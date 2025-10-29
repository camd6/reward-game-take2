const fs = require('fs');
const path = require('path');

const logDir = path.join(__dirname, '..', 'logs');
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}
const logFile = path.join(logDir, 'app.log');

function writeLog(level, message, meta) {
  const line = `[${new Date().toISOString()}] [${level.toUpperCase()}] ${message} ${meta ? JSON.stringify(meta) : ''}\n`;
  fs.appendFile(logFile, line, () => {});
}

const logger = {
  log: (level, message, meta) => writeLog(level, message, meta),
  stream: {
    write: (message) => {
      writeLog('info', message.trim());
    }
  }
};

module.exports = logger;
