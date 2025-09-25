interface ConnectionStatusProps {
  isConnected: boolean;
}

function ConnectionStatus({ isConnected }: ConnectionStatusProps) {
  return (
    <div className={`connection-status connection-status--${isConnected ? 'connected' : 'disconnected'}`}>
      <div className={`connection-status__indicator connection-status__indicator--${isConnected ? 'connected' : 'disconnected'}`}></div>
      <span>{isConnected ? 'Connected' : 'Connection Lost'}</span>
    </div>
  );
}

export default ConnectionStatus;
