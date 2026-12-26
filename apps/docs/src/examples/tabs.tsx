import { Tab, Tabs, TabsList, TabsPanel } from '@quirk-ui/react/tabs';

export default function Example() {
  return (
    <div style={{ display: 'grid', gap: 32 }}>
      <Tabs defaultValue="preview">
        <TabsList aria-label="View">
          <Tab value="preview">Preview</Tab>
          <Tab value="code">Code</Tab>
          <Tab value="logs">Logs</Tab>
        </TabsList>
        <TabsPanel value="preview">The rendered page.</TabsPanel>
        <TabsPanel value="code">Its source.</TabsPanel>
        <TabsPanel value="logs">What happened during the build.</TabsPanel>
      </Tabs>
      <Tabs variant="underline" defaultValue="general">
        <TabsList aria-label="Settings">
          <Tab value="general">General</Tab>
          <Tab value="members">Members</Tab>
          <Tab value="billing" disabled>
            Billing
          </Tab>
        </TabsList>
        <TabsPanel value="general">Name and address.</TabsPanel>
        <TabsPanel value="members">Who has access.</TabsPanel>
      </Tabs>
    </div>
  );
}
