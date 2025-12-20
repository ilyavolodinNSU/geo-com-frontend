// import { useQuery } from '@tanstack/vue-query';
// import axios from 'axios';

// export function useInitialData() {
//   const query = useQuery({
//     queryKey: ['initialData'],
//     queryFn: async () => {
//       const res = await axios.get('http://localhost:8080/api/initial');
//       return res.data;
//     },
//     staleTime: 1000 * 60, // 1 мин кэш
//   });

//   return query;
// }
