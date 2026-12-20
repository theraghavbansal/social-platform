
import { useState } from "react";
import API from "../api/axios";

function CreatePost({ onPostCreated }) {
  const [text, setText] = useState("");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleImageChange = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select an image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be smaller than 5 MB.");
      return;
    }

    setError("");
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!text.trim() && !image) {
      setError("Write something or select an image.");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();

      formData.append("text", text);

      if (image) {
        formData.append("image", image);
      }

      const response = await API.post("/posts", formData);

      setText("");
      setImage(null);
      setPreview("");

      onPostCreated(response.data.post);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to create post."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="create-post" onSubmit={handleSubmit}>
      <h3>Create a post</h3>

      {error && <p className="error-message">{error}</p>}

      <textarea
        placeholder="What's on your mind?"
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={2000}
        rows={4}
      />

      {preview && (
        <div className="image-preview">
          <img src={preview} alt="Selected preview" />
          <button
            type="button"
            onClick={() => {
              URL.revokeObjectURL(preview);
              setPreview("");
              setImage(null);
            }}
          >
            Remove image
          </button>
        </div>
      )}

      <div className="create-post-actions">
        <label className="upload-label">
          Add image
          <input
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            hidden
          />
        </label>

        <button type="submit" disabled={loading}>
          {loading ? "Publishing..." : "Publish"}
        </button>
      </div>
    </form>
  );
}

export default CreatePost;
