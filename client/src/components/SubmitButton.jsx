// Full-width primary button that shows a spinner while a request is running
function SubmitButton({ loading, children, loadingText = "Please wait..." }) {
  return (
    <button type="submit" className="btn btn-primary w-100 py-2 fw-medium" disabled={loading}>
      {loading ? (
        <>
          <span className="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
          {loadingText}
        </>
      ) : (
        children
      )}
    </button>
  );
}

export default SubmitButton;
