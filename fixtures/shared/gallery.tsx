'use client';

import * as npmBadge from '@quirk-ui/react/badge';
import * as npmBanner from '@quirk-ui/react/banner';
import * as npmBreadcrumbs from '@quirk-ui/react/breadcrumbs';
import * as npmButton from '@quirk-ui/react/button';
import { ButtonGroup } from '@quirk-ui/react/button-group';
import * as npmCard from '@quirk-ui/react/card';
import * as npmCheckbox from '@quirk-ui/react/checkbox';
import * as npmDatePicker from '@quirk-ui/react/date-picker';
import * as npmInput from '@quirk-ui/react/input';
import * as npmMeter from '@quirk-ui/react/meter';
import * as npmRadio from '@quirk-ui/react/radio';
import * as npmSelect from '@quirk-ui/react/select';
import * as npmSlider from '@quirk-ui/react/slider';
import * as npmSwitch from '@quirk-ui/react/switch';
import * as npmTable from '@quirk-ui/react/table';
import * as npmTabs from '@quirk-ui/react/tabs';
import * as npmText from '@quirk-ui/react/text';
import * as badge from './quirk/badge';
import * as banner from './quirk/banner';
import * as breadcrumbs from './quirk/breadcrumbs';
import * as button from './quirk/button';
import * as card from './quirk/card';
import * as checkbox from './quirk/checkbox';
import * as datePicker from './quirk/date-picker';
import * as input from './quirk/input';
import * as meter from './quirk/meter';
import * as radio from './quirk/radio';
import * as select from './quirk/select';
import * as slider from './quirk/slider';
import * as switchModule from './quirk/switch';
import * as table from './quirk/table';
import * as tabs from './quirk/tabs';
import * as text from './quirk/text';

const npm = { ...npmBadge, ...npmBanner, ...npmBreadcrumbs, ...npmButton, ...npmCard, ...npmCheckbox, ...npmDatePicker, ...npmInput, ...npmMeter, ...npmRadio, ...npmSelect, ...npmSlider, ...npmSwitch, ...npmTable, ...npmTabs, ...npmText };
const ejected: typeof npm = { ...badge, ...banner, ...breadcrumbs, ...button, ...card, ...checkbox, ...datePicker, ...input, ...meter, ...radio, ...select, ...slider, ...switchModule, ...table, ...tabs, ...text };

function Components({ ui, id }: { ui: typeof npm; id: string }) {
  return (
    <section id={id} style={{ width: 480 }}>
      <ui.Text variant="heading2">Title</ui.Text>
      <ui.Badge variant="success">Live</ui.Badge>
      <ui.Banner title="Heads up">Text</ui.Banner>
      <ui.Breadcrumbs>
        <ui.BreadcrumbLink href="#a">A</ui.BreadcrumbLink>
        <ui.BreadcrumbCurrent>B</ui.BreadcrumbCurrent>
      </ui.Breadcrumbs>
      {/* The group always comes from npm: ejected buttons must still join it. */}
      <ButtonGroup aria-label="Group">
        <ui.Button>One</ui.Button>
        <ui.Button>Two</ui.Button>
      </ButtonGroup>
      <ui.Card>
        <ui.CardHeader>Header</ui.CardHeader>
        <ui.CardBody>Body</ui.CardBody>
      </ui.Card>
      <ui.Input label="Name" error="Required" />
      <ui.Checkbox label="Check" description="Help" defaultChecked />
      <ui.RadioGroup legend="Plan" appearance="card" defaultValue="a">
        <ui.Radio value="a" label="A" />
        <ui.Radio value="b" label="B" />
      </ui.RadioGroup>
      <ui.Switch label="Switch" defaultChecked />
      <ui.Select label="Select" items={[{ value: 'a', label: 'A' }]} defaultValue="a" />
      <ui.Slider label="Slider" defaultValue={40} />
      <ui.Meter label="Meter" value={30} />
      <ui.DatePicker mode="range" defaultMonth={new Date(2026, 0)} selected={{ from: new Date(2026, 0, 5), to: new Date(2026, 0, 9) }} />
      <ui.Tabs defaultValue="a">
        <ui.TabsList aria-label="Tabs">
          <ui.Tab value="a">A</ui.Tab>
          <ui.Tab value="b">B</ui.Tab>
        </ui.TabsList>
        <ui.TabsPanel value="a">Panel</ui.TabsPanel>
      </ui.Tabs>
      <ui.Table>
        <ui.TableBody>
          <ui.TableRow><ui.TableCell>1</ui.TableCell></ui.TableRow>
          <ui.TableRow><ui.TableCell>2</ui.TableCell></ui.TableRow>
        </ui.TableBody>
      </ui.Table>
    </section>
  );
}

export function Gallery() {
  return (
    <>
      <Components ui={npm} id="gallery-npm" />
      <Components ui={ejected} id="gallery-ejected" />
    </>
  );
}
