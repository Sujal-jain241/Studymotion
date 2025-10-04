import axios from "axios";

export const axiosInstance = axios.create({});

export const apiConnector = (method, url, bodyData, headers, params) => {
  // If bodyData is FormData and headers include Content-Type: multipart/form-data,
  // remove the Content-Type header to let the browser set the boundary automatically
  const finalHeaders = { ...headers };
  if (bodyData instanceof FormData && finalHeaders["Content-Type"] === "multipart/form-data") {
    delete finalHeaders["Content-Type"];
  }
  
  return axiosInstance({
    method: `${method}`,
    url: `${url}`,
    data: bodyData ? bodyData : null,
    headers: Object.keys(finalHeaders).length > 0 ? finalHeaders : null,
    params: params ? params : null,
  });
};
