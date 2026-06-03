export const apibaseurl = "http://localhost:8002";
export const imgurl = import.meta.env.BASE_URL;
export function callApi(reqMethod, apiUrl, jsonData, formData, responseHandler, jwtToken = "")
{
    const headers = {};
    if (jsonData) headers["Content-Type"] = "application/json";
    if (jwtToken) headers["Token"] = jwtToken;

    const options = {
        method: reqMethod, 
        headers: headers, 
        body: jsonData ? JSON.stringify(jsonData) : formData ? formData : undefined
    };

    fetch(apiUrl, options)
        .then((res) => res.json())
        .then((data) => responseHandler(data))
        .catch(() => responseHandler({
            code: 0,
            message: "Unable to connect to the backend. Please check that the backend is running on port 8002 and CORS allows this frontend URL."
        }));
}
