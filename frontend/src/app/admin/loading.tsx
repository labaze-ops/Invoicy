import { Grid, Skeleton, Stack } from "@mui/material";

export default function Loading() {
  return (
    <Stack spacing={2.5}>
      <Skeleton variant="rounded" width={260} height={44} />
      <Grid container spacing={2.5}>
        {[0, 1, 2, 3].map((i) => (
          <Grid item xs={12} sm={6} lg={3} key={i}>
            <Skeleton variant="rounded" height={104} />
          </Grid>
        ))}
      </Grid>
      <Skeleton variant="rounded" height={340} />
    </Stack>
  );
}
