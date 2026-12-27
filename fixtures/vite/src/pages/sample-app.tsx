import { Badge } from '@quirk-ui/react/badge';
import { Banner } from '@quirk-ui/react/banner';
import { BreadcrumbCurrent, BreadcrumbLink, Breadcrumbs } from '@quirk-ui/react/breadcrumbs';
import { Button } from '@quirk-ui/react/button';
import { Card, CardBody, CardHeader } from '@quirk-ui/react/card';
import { TimeseriesChart } from '@quirk-ui/react/chart';
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from '@quirk-ui/react/combobox';
import { AlertDialog, Dialog, DialogClose, DialogContent, DialogTrigger } from '@quirk-ui/react/dialog';
import { Form } from '@quirk-ui/react/form';
import { Grid } from '@quirk-ui/react/grid';
import { Input } from '@quirk-ui/react/input';
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuTrigger } from '@quirk-ui/react/menu';
import { Meter } from '@quirk-ui/react/meter';
import { Pagination } from '@quirk-ui/react/pagination';
import { Select } from '@quirk-ui/react/select';
import { Switch } from '@quirk-ui/react/switch';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@quirk-ui/react/table';
import { Tab, Tabs, TabsList, TabsPanel } from '@quirk-ui/react/tabs';
import { Text } from '@quirk-ui/react/text';
import { ToastProvider, useToast } from '@quirk-ui/react/toast';
import * as stylex from '@stylexjs/stylex';
import { useState } from 'react';

type Project = { name: string; region: string; status: 'success' | 'warning' | 'error' };

const regions = [
  { value: 'cgk', label: 'Jakarta' },
  { value: 'sin', label: 'Singapore' },
  { value: 'nrt', label: 'Tokyo' },
];
const frameworks = ['Next.js', 'Vite', 'Astro', 'Laravel'];
const statuses = ['success', 'warning', 'error'] as const;
const seed: Project[] = Array.from({ length: 12 }, (_, index) => ({
  name: `project-${index + 1}`,
  region: regions[index % 3].label,
  status: statuses[index % 3],
}));

const hour = 3_600_000;
const start = Date.UTC(2026, 0, 1);
const points = (value: (index: number) => number) => Array.from({ length: 24 }, (_, index) => [start + index * hour, Math.round(value(index))] as const);
const series = [
  { name: 'Cached', data: points((index) => 620 + 240 * Math.sin(index / 3.5)) },
  { name: 'Uncached', data: points((index) => 300 + 90 * Math.cos(index / 2.5)) },
];

const styles = stylex.create({
  page: { maxWidth: 1040, marginInline: 'auto', padding: 24, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 24 },
  bar: { display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  row: { display: 'flex', alignItems: 'center', gap: 12 },
  scroll: { overflowX: 'auto', marginBottom: 12 },
  wide: { paddingInline: 32 },
});

function CreateProject({ onCreate }: { onCreate: (project: Project) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="primary" sx={styles.wide} />}>New project</DialogTrigger>
      <DialogContent title="Create a project" description="You can change all of this later.">
        <Form
          onFormSubmit={(values) => {
            onCreate({ name: values.name, region: regions.find((region) => region.value === values.region)!.label, status: 'success' });
            setOpen(false);
          }}
        >
          <Input name="name" label="Name" description="Lowercase letters and dashes" pattern="[a-z\-]+" required />
          <Select name="region" label="Region" placeholder="Choose a region" items={regions} required />
          <Combobox name="framework" label="Framework" items={frameworks}>
            <ComboboxInput placeholder="Search frameworks" />
            <ComboboxContent>
              <ComboboxEmpty />
              <ComboboxList>
                {(item: string) => (
                  <ComboboxItem key={item} value={item}>
                    {item}
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
          <Switch name="autoDeploy" label="Auto deploy" description="Deploy each push to main" defaultChecked />
          <Button type="submit" variant="primary">
            Create
          </Button>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

function ProjectList() {
  const toast = useToast();
  const [projects, setProjects] = useState(seed);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [doomed, setDoomed] = useState<Project | null>(null);
  const [confirming, setConfirming] = useState(false);

  return (
    <main {...stylex.props(styles.page)}>
      <Breadcrumbs>
        <BreadcrumbLink href="#">Acme</BreadcrumbLink>
        <BreadcrumbCurrent>Projects</BreadcrumbCurrent>
      </Breadcrumbs>

      <header {...stylex.props(styles.bar)}>
        <Text variant="heading1">Projects</Text>
        <div {...stylex.props(styles.row)}>
          <Switch label="Dark" onCheckedChange={(dark) => (document.documentElement.dataset.mode = dark ? 'dark' : 'light')} />
          <CreateProject
            onCreate={(project) => {
              setProjects((current) => [project, ...current]);
              setPage(1);
              toast.add({ type: 'success', title: `${project.name} created` });
            }}
          />
        </div>
      </header>

      <Banner variant="warning" title="Maintenance on Sunday" action={<Button size="sm">Details</Button>}>
        Deploys pause between 02:00 and 03:00.
      </Banner>

      <Grid columns={3}>
        <Card>
          <CardHeader>Requests</CardHeader>
          <CardBody>
            <Text variant="heading2">12,480</Text>
            <Text variant="secondary">Up 8% from last week.</Text>
          </CardBody>
        </Card>
        <Card>
          <CardHeader>Projects</CardHeader>
          <CardBody>
            <Text variant="heading2">{projects.length}</Text>
            <Text variant="secondary">Across 3 regions.</Text>
          </CardBody>
        </Card>
        <Card>
          <CardHeader>Usage</CardHeader>
          <CardBody>
            <Meter label="Storage" value={7.2} max={10} valueText="7.2 GB of 10 GB" />
          </CardBody>
        </Card>
      </Grid>

      <Tabs defaultValue="projects">
        <TabsList aria-label="View">
          <Tab value="projects">Projects</Tab>
          <Tab value="traffic">Traffic</Tab>
        </TabsList>
        <TabsPanel value="projects">
          <div {...stylex.props(styles.scroll)}>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Project</TableHead>
                  <TableHead>Region</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {projects.slice((page - 1) * pageSize, page * pageSize).map((project) => (
                  <TableRow key={project.name}>
                    <TableCell>{project.name}</TableCell>
                    <TableCell>{project.region}</TableCell>
                    <TableCell>
                      <Badge dot variant={project.status}>
                        {project.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Menu>
                        <MenuTrigger render={<Button size="sm" variant="ghost" shape="square" aria-label={`Actions for ${project.name}`} />}>⋯</MenuTrigger>
                        <MenuContent align="end">
                          <MenuItem onClick={() => toast.add({ title: 'Link copied' })}>Copy link</MenuItem>
                          <MenuSeparator />
                          <MenuItem
                            variant="danger"
                            onClick={() => {
                              setDoomed(project);
                              setConfirming(true);
                            }}
                          >
                            Delete
                          </MenuItem>
                        </MenuContent>
                      </Menu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <Pagination
            page={page}
            pageSize={pageSize}
            total={projects.length}
            onPageChange={setPage}
            pageSizeOptions={[5, 10]}
            onPageSizeChange={(next) => {
              setPageSize(next);
              setPage(1);
            }}
          />
        </TabsPanel>
        <TabsPanel value="traffic">
          <TimeseriesChart aria-label="Requests per hour" series={series} height={280} />
        </TabsPanel>
      </Tabs>

      <AlertDialog open={confirming} onOpenChange={setConfirming}>
        <DialogContent
          size="sm"
          title={`Delete ${doomed?.name}?`}
          description="Its deployments stop at once. You cannot undo this."
          closeLabel={null}
          footer={
            <>
              <DialogClose render={<Button />}>Cancel</DialogClose>
              <DialogClose
                render={<Button variant="destructive" />}
                onClick={() => {
                  setProjects((current) => current.filter((project) => project !== doomed));
                  toast.add({ type: 'success', title: `${doomed?.name} deleted` });
                }}
              >
                Delete
              </DialogClose>
            </>
          }
        />
      </AlertDialog>
    </main>
  );
}

/** A page as an app would build it. fixtures/sanity.ts clicks through it. */
export default function SampleApp() {
  return (
    <ToastProvider>
      <ProjectList />
    </ToastProvider>
  );
}
