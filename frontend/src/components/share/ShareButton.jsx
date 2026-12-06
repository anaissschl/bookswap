function ShareButton() {
  return (
    <button
      className="btn btn-warning"
      type="button"
      data-bs-toggle="modal"
      data-bs-target="#share-modal"
      aria-haspopup="dialog"
    >
      📖 Partager un livre
    </button>
  );
}

export default ShareButton;
