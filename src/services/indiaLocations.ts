export interface LocationCoords {
  latitude: number;
  longitude: number;
  timezone: string;
}

export interface CityEntry {
  name: string;
  latitude: number;
  longitude: number;
}

export interface DistrictEntry {
  name: string;
  latitude: number;
  longitude: number;
  cities: CityEntry[];
}

export interface StateEntry {
  name: string;
  ta?: string;
  latitude: number;
  longitude: number;
  districts: DistrictEntry[];
}

export const COUNTRIES: Array<{ name: string; timezone: string }> = [
  { name: 'India', timezone: 'Asia/Kolkata' },
  { name: 'Sri Lanka', timezone: 'Asia/Colombo' },
  { name: 'Singapore', timezone: 'Asia/Singapore' },
  { name: 'Malaysia', timezone: 'Asia/Kuala_Lumpur' },
  { name: 'United Arab Emirates', timezone: 'Asia/Dubai' },
  { name: 'United Kingdom', timezone: 'Europe/London' },
  { name: 'United States', timezone: 'America/New_York' },
  { name: 'Other', timezone: 'UTC' },
];

export const INDIA_STATES: StateEntry[] = [
  {
    name: 'Tamil Nadu',
    ta: 'தமிழ்நாடு',
    latitude: 13.0827,
    longitude: 80.2707,
    districts: [
      {
        name: 'Chennai',
        latitude: 13.0827,
        longitude: 80.2707,
        cities: [
          { name: 'Chennai', latitude: 13.0827, longitude: 80.2707 },
          { name: 'Tambaram', latitude: 12.9249, longitude: 80.1000 },
          { name: 'Avadi', latitude: 13.1067, longitude: 80.0970 },
        ],
      },
      {
        name: 'Coimbatore',
        latitude: 11.0168,
        longitude: 76.9558,
        cities: [
          { name: 'Coimbatore', latitude: 11.0168, longitude: 76.9558 },
          { name: 'Pollachi', latitude: 10.6588, longitude: 77.0087 },
          { name: 'Mettupalayam', latitude: 11.2990, longitude: 76.9350 },
        ],
      },
      {
        name: 'Madurai',
        latitude: 9.9252,
        longitude: 78.1198,
        cities: [
          { name: 'Madurai', latitude: 9.9252, longitude: 78.1198 },
          { name: 'Melur', latitude: 10.0315, longitude: 78.3388 },
          { name: 'Thirumangalam', latitude: 9.8235, longitude: 77.9866 },
        ],
      },
      {
        name: 'Tiruchirappalli',
        latitude: 10.7905,
        longitude: 78.7047,
        cities: [
          { name: 'Tiruchirappalli', latitude: 10.7905, longitude: 78.7047 },
          { name: 'Srirangam', latitude: 10.8625, longitude: 78.6932 },
          { name: 'Manapparai', latitude: 10.6075, longitude: 78.4243 },
        ],
      },
      {
        name: 'Salem',
        latitude: 11.6643,
        longitude: 78.1460,
        cities: [
          { name: 'Salem', latitude: 11.6643, longitude: 78.1460 },
          { name: 'Attur', latitude: 11.5944, longitude: 78.6006 },
          { name: 'Mettur', latitude: 11.7863, longitude: 77.8008 },
        ],
      },
      {
        name: 'Tirunelveli',
        latitude: 8.7139,
        longitude: 77.7567,
        cities: [
          { name: 'Tirunelveli', latitude: 8.7139, longitude: 77.7567 },
          { name: 'Palayamkottai', latitude: 8.7200, longitude: 77.7400 },
          { name: 'Ambasamudram', latitude: 8.7094, longitude: 77.4547 },
        ],
      },
      {
        name: 'Erode',
        latitude: 11.3410,
        longitude: 77.7172,
        cities: [
          { name: 'Erode', latitude: 11.3410, longitude: 77.7172 },
          { name: 'Gobichettipalayam', latitude: 11.4545, longitude: 77.4366 },
          { name: 'Bhavani', latitude: 11.4480, longitude: 77.6820 },
        ],
      },
      {
        name: 'Vellore',
        latitude: 12.9165,
        longitude: 79.1325,
        cities: [
          { name: 'Vellore', latitude: 12.9165, longitude: 79.1325 },
          { name: 'Katpadi', latitude: 12.9698, longitude: 79.1452 },
          { name: 'Gudiyatham', latitude: 12.9445, longitude: 78.8712 },
        ],
      },
      {
        name: 'Thanjavur',
        latitude: 10.7870,
        longitude: 79.1378,
        cities: [
          { name: 'Thanjavur', latitude: 10.7870, longitude: 79.1378 },
          { name: 'Kumbakonam', latitude: 10.9602, longitude: 79.3845 },
          { name: 'Pattukkottai', latitude: 10.4272, longitude: 79.3189 },
        ],
      },
      {
        name: 'Thoothukudi',
        latitude: 8.7642,
        longitude: 78.1348,
        cities: [
          { name: 'Thoothukudi', latitude: 8.7642, longitude: 78.1348 },
          { name: 'Kovilpatti', latitude: 9.1715, longitude: 77.8696 },
          { name: 'Tiruchendur', latitude: 8.4963, longitude: 78.1243 },
        ],
      },
      {
        name: 'Kanyakumari',
        latitude: 8.0883,
        longitude: 77.5385,
        cities: [
          { name: 'Nagercoil', latitude: 8.1833, longitude: 77.4119 },
          { name: 'Kanyakumari', latitude: 8.0883, longitude: 77.5385 },
          { name: 'Marthandam', latitude: 8.3080, longitude: 77.2240 },
        ],
      },
      {
        name: 'Tiruppur',
        latitude: 11.1085,
        longitude: 77.3411,
        cities: [
          { name: 'Tiruppur', latitude: 11.1085, longitude: 77.3411 },
          { name: 'Avinashi', latitude: 11.1920, longitude: 77.2686 },
          { name: 'Udumalaipettai', latitude: 10.5830, longitude: 77.2500 },
        ],
      },
      {
        name: 'Dindigul',
        latitude: 10.3624,
        longitude: 77.9695,
        cities: [
          { name: 'Dindigul', latitude: 10.3624, longitude: 77.9695 },
          { name: 'Palani', latitude: 10.4500, longitude: 77.5167 },
          { name: 'Kodaikanal', latitude: 10.2381, longitude: 77.4892 },
        ],
      },
      {
        name: 'Kanchipuram',
        latitude: 12.8342,
        longitude: 79.7036,
        cities: [{ name: 'Kanchipuram', latitude: 12.8342, longitude: 79.7036 }],
      },
      {
        name: 'Cuddalore',
        latitude: 11.7480,
        longitude: 79.7714,
        cities: [
          { name: 'Cuddalore', latitude: 11.7480, longitude: 79.7714 },
          { name: 'Chidambaram', latitude: 11.3982, longitude: 79.6954 },
        ],
      },
      {
        name: 'Nagapattinam',
        latitude: 10.7672,
        longitude: 79.8449,
        cities: [{ name: 'Nagapattinam', latitude: 10.7672, longitude: 79.8449 }],
      },
      {
        name: 'Villupuram',
        latitude: 11.9401,
        longitude: 79.4861,
        cities: [{ name: 'Villupuram', latitude: 11.9401, longitude: 79.4861 }],
      },
      {
        name: 'Namakkal',
        latitude: 11.2189,
        longitude: 78.1677,
        cities: [
          { name: 'Namakkal', latitude: 11.2189, longitude: 78.1677 },
          { name: 'Tiruchengode', latitude: 11.3790, longitude: 77.8950 },
        ],
      },
      {
        name: 'Karur',
        latitude: 10.9601,
        longitude: 78.0766,
        cities: [{ name: 'Karur', latitude: 10.9601, longitude: 78.0766 }],
      },
      {
        name: 'Sivaganga',
        latitude: 9.8433,
        longitude: 78.4809,
        cities: [
          { name: 'Sivaganga', latitude: 9.8433, longitude: 78.4809 },
          { name: 'Karaikudi', latitude: 10.0735, longitude: 78.7732 },
        ],
      },
      {
        name: 'Virudhunagar',
        latitude: 9.5680,
        longitude: 77.9624,
        cities: [
          { name: 'Virudhunagar', latitude: 9.5680, longitude: 77.9624 },
          { name: 'Sivakasi', latitude: 9.4533, longitude: 77.8024 },
        ],
      },
      {
        name: 'Ramanathapuram',
        latitude: 9.3639,
        longitude: 78.8395,
        cities: [
          { name: 'Ramanathapuram', latitude: 9.3639, longitude: 78.8395 },
          { name: 'Rameswaram', latitude: 9.2876, longitude: 79.3129 },
        ],
      },
      {
        name: 'Theni',
        latitude: 10.0104,
        longitude: 77.4768,
        cities: [{ name: 'Theni', latitude: 10.0104, longitude: 77.4768 }],
      },
      {
        name: 'Krishnagiri',
        latitude: 12.5186,
        longitude: 78.2137,
        cities: [
          { name: 'Krishnagiri', latitude: 12.5186, longitude: 78.2137 },
          { name: 'Hosur', latitude: 12.7409, longitude: 77.8253 },
        ],
      },
      {
        name: 'Dharmapuri',
        latitude: 12.1211,
        longitude: 78.1582,
        cities: [{ name: 'Dharmapuri', latitude: 12.1211, longitude: 78.1582 }],
      },
      {
        name: 'Nilgiris',
        latitude: 11.4102,
        longitude: 76.6950,
        cities: [
          { name: 'Ooty (Udhagamandalam)', latitude: 11.4102, longitude: 76.6950 },
          { name: 'Coonoor', latitude: 11.3530, longitude: 76.7959 },
        ],
      },
    ],
  },
  {
    name: 'Karnataka',
    ta: 'கர்நாடகா',
    latitude: 12.9716,
    longitude: 77.5946,
    districts: [
      {
        name: 'Bengaluru Urban',
        latitude: 12.9716,
        longitude: 77.5946,
        cities: [{ name: 'Bengaluru', latitude: 12.9716, longitude: 77.5946 }],
      },
      {
        name: 'Mysuru',
        latitude: 12.2958,
        longitude: 76.6394,
        cities: [{ name: 'Mysuru', latitude: 12.2958, longitude: 76.6394 }],
      },
      {
        name: 'Dakshina Kannada',
        latitude: 12.9141,
        longitude: 74.8560,
        cities: [{ name: 'Mangaluru', latitude: 12.9141, longitude: 74.8560 }],
      },
      {
        name: 'Dharwad',
        latitude: 15.3647,
        longitude: 75.1240,
        cities: [{ name: 'Hubballi-Dharwad', latitude: 15.3647, longitude: 75.1240 }],
      },
    ],
  },
  {
    name: 'Kerala',
    ta: 'கேரளா',
    latitude: 8.5241,
    longitude: 76.9366,
    districts: [
      {
        name: 'Thiruvananthapuram',
        latitude: 8.5241,
        longitude: 76.9366,
        cities: [{ name: 'Thiruvananthapuram', latitude: 8.5241, longitude: 76.9366 }],
      },
      {
        name: 'Ernakulam',
        latitude: 9.9312,
        longitude: 76.2673,
        cities: [{ name: 'Kochi', latitude: 9.9312, longitude: 76.2673 }],
      },
      {
        name: 'Kozhikode',
        latitude: 11.2588,
        longitude: 75.7804,
        cities: [{ name: 'Kozhikode', latitude: 11.2588, longitude: 75.7804 }],
      },
      {
        name: 'Palakkad',
        latitude: 10.7867,
        longitude: 76.6548,
        cities: [{ name: 'Palakkad', latitude: 10.7867, longitude: 76.6548 }],
      },
      {
        name: 'Thrissur',
        latitude: 10.5276,
        longitude: 76.2144,
        cities: [{ name: 'Thrissur', latitude: 10.5276, longitude: 76.2144 }],
      },
    ],
  },
  {
    name: 'Andhra Pradesh',
    ta: 'ஆந்திரப் பிரதேசம்',
    latitude: 16.5062,
    longitude: 80.6480,
    districts: [
      {
        name: 'Visakhapatnam',
        latitude: 17.6868,
        longitude: 83.2185,
        cities: [{ name: 'Visakhapatnam', latitude: 17.6868, longitude: 83.2185 }],
      },
      {
        name: 'NTR (Vijayawada)',
        latitude: 16.5062,
        longitude: 80.6480,
        cities: [{ name: 'Vijayawada', latitude: 16.5062, longitude: 80.6480 }],
      },
      {
        name: 'Tirupati',
        latitude: 13.6288,
        longitude: 79.4192,
        cities: [{ name: 'Tirupati', latitude: 13.6288, longitude: 79.4192 }],
      },
    ],
  },
  {
    name: 'Telangana',
    ta: 'தெலுங்கானா',
    latitude: 17.3850,
    longitude: 78.4867,
    districts: [
      {
        name: 'Hyderabad',
        latitude: 17.3850,
        longitude: 78.4867,
        cities: [{ name: 'Hyderabad', latitude: 17.3850, longitude: 78.4867 }],
      },
      {
        name: 'Warangal',
        latitude: 17.9689,
        longitude: 79.5941,
        cities: [{ name: 'Warangal', latitude: 17.9689, longitude: 79.5941 }],
      },
    ],
  },
  {
    name: 'Maharashtra',
    ta: 'மகாராஷ்டிரா',
    latitude: 19.0760,
    longitude: 72.8777,
    districts: [
      {
        name: 'Mumbai',
        latitude: 19.0760,
        longitude: 72.8777,
        cities: [{ name: 'Mumbai', latitude: 19.0760, longitude: 72.8777 }],
      },
      {
        name: 'Pune',
        latitude: 18.5204,
        longitude: 73.8567,
        cities: [{ name: 'Pune', latitude: 18.5204, longitude: 73.8567 }],
      },
      {
        name: 'Nagpur',
        latitude: 21.1458,
        longitude: 79.0882,
        cities: [{ name: 'Nagpur', latitude: 21.1458, longitude: 79.0882 }],
      },
    ],
  },
  {
    name: 'Gujarat',
    latitude: 23.0225,
    longitude: 72.5714,
    districts: [
      {
        name: 'Ahmedabad',
        latitude: 23.0225,
        longitude: 72.5714,
        cities: [{ name: 'Ahmedabad', latitude: 23.0225, longitude: 72.5714 }],
      },
      {
        name: 'Surat',
        latitude: 21.1702,
        longitude: 72.8311,
        cities: [{ name: 'Surat', latitude: 21.1702, longitude: 72.8311 }],
      },
    ],
  },
  {
    name: 'Rajasthan',
    latitude: 26.9124,
    longitude: 75.7873,
    districts: [
      {
        name: 'Jaipur',
        latitude: 26.9124,
        longitude: 75.7873,
        cities: [{ name: 'Jaipur', latitude: 26.9124, longitude: 75.7873 }],
      },
      {
        name: 'Jodhpur',
        latitude: 26.2389,
        longitude: 73.0243,
        cities: [{ name: 'Jodhpur', latitude: 26.2389, longitude: 73.0243 }],
      },
    ],
  },
  {
    name: 'Uttar Pradesh',
    latitude: 26.8467,
    longitude: 80.9462,
    districts: [
      {
        name: 'Lucknow',
        latitude: 26.8467,
        longitude: 80.9462,
        cities: [{ name: 'Lucknow', latitude: 26.8467, longitude: 80.9462 }],
      },
      {
        name: 'Varanasi',
        latitude: 25.3176,
        longitude: 82.9739,
        cities: [{ name: 'Varanasi', latitude: 25.3176, longitude: 82.9739 }],
      },
    ],
  },
  {
    name: 'West Bengal',
    latitude: 22.5726,
    longitude: 88.3639,
    districts: [
      {
        name: 'Kolkata',
        latitude: 22.5726,
        longitude: 88.3639,
        cities: [{ name: 'Kolkata', latitude: 22.5726, longitude: 88.3639 }],
      },
    ],
  },
  {
    name: 'Madhya Pradesh',
    latitude: 23.2599,
    longitude: 77.4126,
    districts: [
      {
        name: 'Bhopal',
        latitude: 23.2599,
        longitude: 77.4126,
        cities: [{ name: 'Bhopal', latitude: 23.2599, longitude: 77.4126 }],
      },
      {
        name: 'Indore',
        latitude: 22.7196,
        longitude: 75.8577,
        cities: [{ name: 'Indore', latitude: 22.7196, longitude: 75.8577 }],
      },
    ],
  },
  {
    name: 'Bihar',
    latitude: 25.5941,
    longitude: 85.1376,
    districts: [
      {
        name: 'Patna',
        latitude: 25.5941,
        longitude: 85.1376,
        cities: [{ name: 'Patna', latitude: 25.5941, longitude: 85.1376 }],
      },
    ],
  },
  {
    name: 'Odisha',
    latitude: 20.2961,
    longitude: 85.8245,
    districts: [
      {
        name: 'Khordha',
        latitude: 20.2961,
        longitude: 85.8245,
        cities: [{ name: 'Bhubaneswar', latitude: 20.2961, longitude: 85.8245 }],
      },
    ],
  },
  {
    name: 'Punjab',
    latitude: 30.7333,
    longitude: 76.7794,
    districts: [
      {
        name: 'Ludhiana',
        latitude: 30.9010,
        longitude: 75.8573,
        cities: [{ name: 'Ludhiana', latitude: 30.9010, longitude: 75.8573 }],
      },
      {
        name: 'Amritsar',
        latitude: 31.6340,
        longitude: 74.8723,
        cities: [{ name: 'Amritsar', latitude: 31.6340, longitude: 74.8723 }],
      },
    ],
  },
  {
    name: 'Haryana',
    latitude: 28.4595,
    longitude: 77.0266,
    districts: [
      {
        name: 'Gurugram',
        latitude: 28.4595,
        longitude: 77.0266,
        cities: [{ name: 'Gurugram', latitude: 28.4595, longitude: 77.0266 }],
      },
    ],
  },
  {
    name: 'Assam',
    latitude: 26.1445,
    longitude: 91.7362,
    districts: [
      {
        name: 'Kamrup Metropolitan',
        latitude: 26.1445,
        longitude: 91.7362,
        cities: [{ name: 'Guwahati', latitude: 26.1445, longitude: 91.7362 }],
      },
    ],
  },
  {
    name: 'Jharkhand',
    latitude: 23.3441,
    longitude: 85.3096,
    districts: [
      {
        name: 'Ranchi',
        latitude: 23.3441,
        longitude: 85.3096,
        cities: [{ name: 'Ranchi', latitude: 23.3441, longitude: 85.3096 }],
      },
    ],
  },
  {
    name: 'Chhattisgarh',
    latitude: 21.2514,
    longitude: 81.6296,
    districts: [
      {
        name: 'Raipur',
        latitude: 21.2514,
        longitude: 81.6296,
        cities: [{ name: 'Raipur', latitude: 21.2514, longitude: 81.6296 }],
      },
    ],
  },
  {
    name: 'Uttarakhand',
    latitude: 30.3165,
    longitude: 78.0322,
    districts: [
      {
        name: 'Dehradun',
        latitude: 30.3165,
        longitude: 78.0322,
        cities: [{ name: 'Dehradun', latitude: 30.3165, longitude: 78.0322 }],
      },
    ],
  },
  {
    name: 'Himachal Pradesh',
    latitude: 31.1048,
    longitude: 77.1734,
    districts: [
      {
        name: 'Shimla',
        latitude: 31.1048,
        longitude: 77.1734,
        cities: [{ name: 'Shimla', latitude: 31.1048, longitude: 77.1734 }],
      },
    ],
  },
  {
    name: 'Goa',
    latitude: 15.4909,
    longitude: 73.8278,
    districts: [
      {
        name: 'North Goa',
        latitude: 15.4909,
        longitude: 73.8278,
        cities: [{ name: 'Panaji', latitude: 15.4909, longitude: 73.8278 }],
      },
    ],
  },
  {
    name: 'Tripura',
    latitude: 23.8315,
    longitude: 91.2868,
    districts: [
      {
        name: 'West Tripura',
        latitude: 23.8315,
        longitude: 91.2868,
        cities: [{ name: 'Agartala', latitude: 23.8315, longitude: 91.2868 }],
      },
    ],
  },
  {
    name: 'Meghalaya',
    latitude: 25.5788,
    longitude: 91.8933,
    districts: [
      {
        name: 'East Khasi Hills',
        latitude: 25.5788,
        longitude: 91.8933,
        cities: [{ name: 'Shillong', latitude: 25.5788, longitude: 91.8933 }],
      },
    ],
  },
  {
    name: 'Manipur',
    latitude: 24.8170,
    longitude: 93.9368,
    districts: [
      {
        name: 'Imphal West',
        latitude: 24.8170,
        longitude: 93.9368,
        cities: [{ name: 'Imphal', latitude: 24.8170, longitude: 93.9368 }],
      },
    ],
  },
  {
    name: 'Nagaland',
    latitude: 25.6751,
    longitude: 94.1086,
    districts: [
      {
        name: 'Kohima',
        latitude: 25.6751,
        longitude: 94.1086,
        cities: [{ name: 'Kohima', latitude: 25.6751, longitude: 94.1086 }],
      },
    ],
  },
  {
    name: 'Arunachal Pradesh',
    latitude: 27.0844,
    longitude: 93.6053,
    districts: [
      {
        name: 'Papum Pare',
        latitude: 27.0844,
        longitude: 93.6053,
        cities: [{ name: 'Itanagar', latitude: 27.0844, longitude: 93.6053 }],
      },
    ],
  },
  {
    name: 'Mizoram',
    latitude: 23.7271,
    longitude: 92.7176,
    districts: [
      {
        name: 'Aizawl',
        latitude: 23.7271,
        longitude: 92.7176,
        cities: [{ name: 'Aizawl', latitude: 23.7271, longitude: 92.7176 }],
      },
    ],
  },
  {
    name: 'Sikkim',
    latitude: 27.3389,
    longitude: 88.6065,
    districts: [
      {
        name: 'Gangtok',
        latitude: 27.3389,
        longitude: 88.6065,
        cities: [{ name: 'Gangtok', latitude: 27.3389, longitude: 88.6065 }],
      },
    ],
  },
  // Union Territories
  {
    name: 'Puducherry',
    ta: 'புதுச்சேரி',
    latitude: 11.9416,
    longitude: 79.8083,
    districts: [
      {
        name: 'Puducherry',
        latitude: 11.9416,
        longitude: 79.8083,
        cities: [{ name: 'Puducherry', latitude: 11.9416, longitude: 79.8083 }],
      },
      {
        name: 'Karaikal',
        latitude: 10.9254,
        longitude: 79.8380,
        cities: [{ name: 'Karaikal', latitude: 10.9254, longitude: 79.8380 }],
      },
    ],
  },
  {
    name: 'Delhi (NCT)',
    latitude: 28.6139,
    longitude: 77.2090,
    districts: [
      {
        name: 'New Delhi',
        latitude: 28.6139,
        longitude: 77.2090,
        cities: [{ name: 'New Delhi', latitude: 28.6139, longitude: 77.2090 }],
      },
    ],
  },
  {
    name: 'Chandigarh',
    latitude: 30.7333,
    longitude: 76.7794,
    districts: [
      {
        name: 'Chandigarh',
        latitude: 30.7333,
        longitude: 76.7794,
        cities: [{ name: 'Chandigarh', latitude: 30.7333, longitude: 76.7794 }],
      },
    ],
  },
  {
    name: 'Jammu and Kashmir',
    latitude: 34.0837,
    longitude: 74.7973,
    districts: [
      {
        name: 'Srinagar',
        latitude: 34.0837,
        longitude: 74.7973,
        cities: [{ name: 'Srinagar', latitude: 34.0837, longitude: 74.7973 }],
      },
      {
        name: 'Jammu',
        latitude: 32.7266,
        longitude: 74.8570,
        cities: [{ name: 'Jammu', latitude: 32.7266, longitude: 74.8570 }],
      },
    ],
  },
  {
    name: 'Ladakh',
    latitude: 34.1526,
    longitude: 77.5771,
    districts: [
      {
        name: 'Leh',
        latitude: 34.1526,
        longitude: 77.5771,
        cities: [{ name: 'Leh', latitude: 34.1526, longitude: 77.5771 }],
      },
    ],
  },
  {
    name: 'Andaman and Nicobar Islands',
    latitude: 11.6234,
    longitude: 92.7265,
    districts: [
      {
        name: 'South Andaman',
        latitude: 11.6234,
        longitude: 92.7265,
        cities: [{ name: 'Port Blair', latitude: 11.6234, longitude: 92.7265 }],
      },
    ],
  },
  {
    name: 'Dadra and Nagar Haveli and Daman and Diu',
    latitude: 20.3974,
    longitude: 72.8328,
    districts: [
      {
        name: 'Daman',
        latitude: 20.3974,
        longitude: 72.8328,
        cities: [{ name: 'Daman', latitude: 20.3974, longitude: 72.8328 }],
      },
    ],
  },
  {
    name: 'Lakshadweep',
    latitude: 10.5667,
    longitude: 72.6417,
    districts: [
      {
        name: 'Kavaratti',
        latitude: 10.5667,
        longitude: 72.6417,
        cities: [{ name: 'Kavaratti', latitude: 10.5667, longitude: 72.6417 }],
      },
    ],
  },
];

export function resolveLocationCoordinates(
  country: string,
  stateName: string,
  districtName: string,
  cityName: string
): LocationCoords | null {
  if (country !== 'India') {
    const c = COUNTRIES.find((item) => item.name === country);
    return c ? { latitude: 0, longitude: 0, timezone: c.timezone } : null;
  }

  const state = INDIA_STATES.find((s) => s.name === stateName);
  if (!state) return null;

  const district = state.districts.find((d) => d.name === districtName);
  if (district) {
    const city = district.cities.find((c) => c.name === cityName);
    if (city) {
      return { latitude: city.latitude, longitude: city.longitude, timezone: 'Asia/Kolkata' };
    }
    return { latitude: district.latitude, longitude: district.longitude, timezone: 'Asia/Kolkata' };
  }

  return { latitude: state.latitude, longitude: state.longitude, timezone: 'Asia/Kolkata' };
}
