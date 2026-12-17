"use client";

import { useState, useEffect } from "react";
import CountryMap from "./CountryMap";
import {
  IconButton,
  Menu,
  MenuItem,
  Typography,
  Box,
  LinearProgress,
} from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import { Invoices } from "@/type/Invoices";

const getLatLngForClient = async (
  country: string,
  city: string
): Promise<[number, number] | null> => {
  if (!country || !city) {
    return null;
  }

  try {
    const res = await fetch(`${process.env.API_URL}/geocode`, {
      method: 'POST',
      credentials: "include",
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        country: country,
        city: city,
      }),
    });

    if (!res.ok) {
      console.error("Geocoding request failed with status", res.status);
      return null;
    }

    const data = await res.json();
    if (data.error) {
      console.warn("Geocoding service returned an error");
      return null;
    }

    if (typeof data.lat === "number" && typeof data.lng === "number") {
      return [data.lat, data.lng];
    }

    console.warn("Geocoding service returned an unexpected response");
    return null;

  } catch (error) {
    console.error("Geocoding request failed", error);
    return null;
  }
};


export default function ChartCard({ invoices }: { invoices: Invoices[] }) {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedRegion, setSelectedRegion] = useState<string>("all");
  const [mapData, setMapData] = useState<
    { country: string; customers: number; latLng: [number, number] }[]
  >([]);

  const open = Boolean(anchorEl);

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = (region: string) => {
    setSelectedRegion(region);
    setAnchorEl(null);
  };

  const uniqueCountries = Array.from(
    new Set(
      invoices
        .map((invoice) => invoice.client?.country)
        .filter((country): country is string => Boolean(country)),
    ),
  );

  useEffect(() => {
    let active = true;

    const generateMapData = async () => {
      const locations = new Map<string, { country: string; town: string; count: number }>();
      for (const invoice of invoices) {
        if (!invoice.client) continue;
        const { country, town } = invoice.client;
        if (!country || !town) continue;

        const key = `${country}-${town}`;
        const location = locations.get(key);
        if (location) {
          location.count += 1;
        } else {
          locations.set(key, { country, town, count: 1 });
        }
      }

      const result = (await Promise.all(
        Array.from(locations.entries()).map(async ([key, location]) => {
          const latLng = await getLatLngForClient(location.country, location.town);
          return latLng
            ? { country: key, customers: location.count, latLng }
            : null;
        })
      )).filter((location): location is NonNullable<typeof location> => null !== location);

      if (active) setMapData(result);
    };

    if (invoices.length > 0) {
      generateMapData();
    } else {
      setMapData([]);
    }

    return () => {
      active = false;
    };
  }, [invoices]);

  const customers = mapData.filter((item) => {
    return selectedRegion === "all" || item.country.startsWith(selectedRegion);
  });

  const total = mapData.reduce((acc, curr) => acc + curr.customers, 0);

  return (
    <>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Typography variant="h6">Localisation de vos clients</Typography>
        <IconButton onClick={handleClick}>
          <MoreVertIcon />
        </IconButton>
        <Menu
          anchorEl={anchorEl}
          open={open}
          onClose={() => setAnchorEl(null)}
        >
          <MenuItem onClick={() => handleClose("all")}>Tous les clients</MenuItem>
          {uniqueCountries.map((country, index) => (
            <MenuItem key={index} onClick={() => handleClose(country)}>
              {country}
            </MenuItem>
          ))}
        </Menu>
      </Box>

      <CountryMap data={mapData} />

      <Box sx={{ mt: 2, maxHeight: 300, overflowY: "auto", pr: 1 }}>
        {customers.map((item) => {
          const percent = total > 0 ? Math.round((item.customers / total) * 100) : 0;
          return (
            <Box
              key={item.country}
              sx={{
                mb: 2,
                p: 1,
                borderRadius: 2,
                backgroundColor: "#f9f9f9",
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  mb: 0.5,
                }}
              >
                <Box>
                  <Typography fontWeight={600}>{item.country}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {item.customers} clients
                  </Typography>
                </Box>
                <Typography fontWeight={600}>{percent}%</Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={percent}
                sx={{
                  height: 8,
                  borderRadius: 5,
                  backgroundColor: "#e0e0e0",
                  "& .MuiLinearProgress-bar": {
                    backgroundColor: "#1976d2",
                  },
                }}
              />
            </Box>
          );
        })}
      </Box>
    </>
  );
}
