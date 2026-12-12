process.on('message', (message) => {
  if (
    typeof message === 'object' &&
    message !== null &&
    'signal' in message &&
    (message.signal === 'SIGTERM' || message.signal === 'SIGINT')
  ) {
    process.emit(message.signal, message.signal);
  }
});

await import('../../../dist/main.js');
