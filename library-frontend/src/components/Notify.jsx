const Notify = ({ message }) => {
  if (!message) {
    return null
  }

  const style = {
    color: message.type === 'error' ? 'red' : 'green',
    border: 'solid',
    padding: 5,
    margin: '10px 0',
  }

  return <div style={style}>{message.text}</div>
}

export default Notify
