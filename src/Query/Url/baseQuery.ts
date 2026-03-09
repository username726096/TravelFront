// /* eslint-disable @typescript-eslint/no-explicit-any */
// // eslint-disable-next-line @typescript-eslint/ban-ts-comment
// // @ts-nocheck
// import { removeAuthToken } from "../../helper/UserAuth/auth";
// import axiosInstance from "./axios";
// import * as pako from "pako"; // gzip library

// const axiosBaseQuery = () => async ({
//   url = "",
//   method = "GET",
//   data,
//   params,
//   headers = {},
//   responseType,
// }: {
//   url?: string;
//   method?: string;
//   data?: unknown;
//   params?: Record<string, string>;
//   headers?: Record<string, string>;
//   responseType?: string;
// }) => {
//   try {
//     let finalData = data;

//     const result = await axiosInstance({
//       url,
//       method,
//       data: finalData,
//       params,
//       headers,
//       responseType,
//     });
//     console.log(`Axios Response for ${url}:`, {
//       status: result.status,
//       headers: result.headers,
//       data:
//         responseType === "blob"
//           ? `Blob [type: ${result.data.type}, size: ${result.data.size}]`
//           : result.data,
//     });

//     return { data: result.data };
//   } catch (axiosError: any) {
//     console.log(axiosError)
//     const status = axiosError.response?.status || 500;


//     if (status === 403) {
      
// await removeAuthToken(axiosError.response);
   
//     }

//     console.error(`Axios Error for ${url}:`, {
//       message: axiosError.message,
//       response: axiosError.response
//         ? {
//             status: axiosError.response.status,
//             data: axiosError.response.data,
//             headers: axiosError.response.headers,
//           }
//         : null,
//     });

//     return {
//       error: {
//         status,
//         data: axiosError.response?.data || { message: axiosError.message },
//       },
//     };
//   }
// };

// export default axiosBaseQuery;

/* eslint-disable @typescript-eslint/no-explicit-any */
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck
import { removeAuthToken } from "../../Helper/auth";
import axiosInstance from "./axios";
import * as pako from "pako"; // gzip library

const axiosBaseQuery = () => async ({
  url = "",
  method = "GET",
  data,
  params,
  headers = {},
  responseType,
  _retryCount = 0,
}: {
  url?: string;
  method?: string;
  data?: unknown;
  params?: Record<string, string>;
  headers?: Record<string, string>;
  responseType?: string;
  _retryCount?: number;
}) => {
  try {
    let finalData = data;

    const result = await axiosInstance({
      url,
      method,
      data: finalData,
      params,
      headers,
      responseType,
    });
    console.log(`Axios Response for ${url}:`, {
      status: result.status,
      headers: result.headers,
      data:
        responseType === "blob"
          ? `Blob [type: ${result.data.type}, size: ${result.data.size}]`
          : result.data,
    });

    return { data: result.data };
  } catch (axiosError: any) {
    console.log(axiosError);
    const status = axiosError.response?.status || 500;

    if (status === 403 || status == 401) {

      

      if (_retryCount < 1) {
        console.log(`Retrying request to ${url}...`);
        
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        return axiosBaseQuery()({
          url,
          method,
          data,
          params,
          headers,
          responseType,
          _retryCount: _retryCount + 1,
        });
      } else {
        console.error(`Max retry attempts reached for ${url}. Removing auth token.`);
        // await removeAuthToken(axiosError.response);
      }
      
    }

    console.error(`Axios Error for ${url}:`, {
      message: axiosError.message,
      response: axiosError.response
        ? {
            status: axiosError.response.status,
            data: axiosError.response.data,
            headers: axiosError.response.headers,
          }
        : null,
    });

    return {
      error: {
        status,
        data: axiosError.response?.data || { message: axiosError.message },
      },
    };
  }
};

export default axiosBaseQuery;
