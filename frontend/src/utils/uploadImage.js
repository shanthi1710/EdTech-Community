export async function uploadImageToCloudinary(file) {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", "academian_preset");

  const res = await fetch("https://api.cloudinary.com/v1_1/dzgg56jri/image/upload", {
    method: "POST",
    body: formData,
  });

  const data = await res.json();
  return data.secure_url;
}
