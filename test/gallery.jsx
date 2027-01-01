// Every control of @seferdesign/ui, drawn once with made-up data. `test/gallery.test.mjs` renders it (a control that does not parse or
// throws fails there) and `npm run gallery` writes it as a page to look at. A new export needs a line here; the test says so.
import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Bell, Calendar, Home, Inbox, Settings } from 'lucide-react'
import * as UI from '../packages/ui/src/index.js'

const {
  ActivityItem, ActivityList, Alert, AlertDescription, AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger, AlertTitle, Avatar, Badge, Breadcrumb,
  BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator, Button, Calendar: DayCalendar, Card, CardContent, CardDescription, CardFooter,
  CardHeader, CardTitle, Checkbox, Chip, ColorDot, ColorPicker, CommandPalette, CommandPaletteTrigger, Composer, ContentSheet, ContextMenu, DatePicker, Dialog,
  DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger, DropdownMenu, DropdownMenuContent, DropdownMenuGroups,
  DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger,
  DropdownMenuTrigger, Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle, Fact, Facts, FieldRow, FilterBar,
  FilterMenu, GroupStrip, Hairline, Input, Kbd, ListRow, ListSection, LoginForm, MetaText, PageHeading, Pagination, Popover, PopoverAnchor, PopoverClose,
  PopoverContent, PopoverTrigger, ProgressBar, Properties, Property,
  RichSelect, SegmentedControl, Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger, Sidebar, SidebarContent, SidebarFooter,
  SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem,
  SidebarMenuSub, SidebarMenuSubButton, SidebarMenuSubItem, SidebarProvider, SidebarRail, SidebarSection, SidebarTrigger, Skeleton,
  SourceLogo, Spinner, Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow, Tabs, TabsContent,
  TabsList, TabsTrigger, Textarea, ThemeSample, ThemeSwitch, Toaster, useListKeys, useSidebar,
} = UI

const options = [
  { value: 'one', label: 'Acme', icon: <ColorDot color="#3a7bd5" /> },
  { value: 'two', label: 'Globex', icon: <ColorDot /> },
]

function Picker() {
  const [color, setColor] = useState('#3a7bd5')
  return <div data-test="color"><ColorPicker value={color} onChange={setColor} /><output>{color}</output></div>
}

function Fields() {
  const [one, setOne] = useState('one')
  const [many, setMany] = useState(['one', 'two'])
  const [text, setText] = useState('Ship it')
  return (
    <div className="grid max-w-xl gap-3">
      <div className="flex flex-wrap items-center gap-2" data-test="controls">
        <Input placeholder="Input" className="w-40" />
        <RichSelect value={one} onValueChange={setOne} options={options} aria-label="Client" className="w-40" />
        <RichSelect value={many} onValueChange={setMany} options={options} multiple aria-label="Clients" className="w-40" />
        <FilterMenu filters={[{ name: 'client', label: 'Client', options }]} toggles={[{ name: 'late', label: 'Late', checked: true }]} />
        <select className="form-select w-32!" aria-label="Plain"><option>Select</option></select>
        <Button>Button</Button>
      </div>
      <Textarea placeholder="Textarea" />
      <Picker />
      <Composer value={text} onChange={setText} onSubmit={() => {}} label="Comment" modes={[{ value: 'a', label: 'Comment' }, { value: 'b', label: 'Note' }]} />
    </div>
  )
}

function Choosing() {
  const [date, setDate] = useState('2026-03-14')
  const [view, setView] = useState('list')
  const [page, setPage] = useState(5)
  return (
    <div className="grid max-w-xl gap-3">
      <div data-test="segments">
        <SegmentedControl label="View" value={view} onValueChange={setView} options={[{ value: 'list', label: 'List' }, { value: 'board', label: 'Board' }]} />
        <SegmentedControl label="Pages" value="today" options={[{ value: 'today', label: 'Today', href: '#today' }]} />
      </div>
      <div data-test="date"><DatePicker label="Due date" value={date} onChange={setDate} min="2026-03-10" /><output>{date}</output></div>
      <DayCalendar mode="single" defaultMonth={new Date(2026, 2, 1)} />
      <div data-test="pages"><Pagination currentPage={page} pageCount={20} linkProps={(target) => ({ href: '#', onClick: (event) => { event.preventDefault(); setPage(target) } })} /></div>
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem><BreadcrumbLink href="#">Clients</BreadcrumbLink></BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem><BreadcrumbPage>Acme</BreadcrumbPage></BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <label><Checkbox defaultChecked /> Billable</label>
      <div data-test="avatar"><Avatar src="missing.png" name="Sam Lee" initials="SL" /></div>
    </div>
  )
}

function Buttons() {
  return (
    <div className="grid gap-3">
      {['default', 'destructive', 'outline', 'secondary', 'ghost', 'link'].map((variant) => (
        <div key={variant} className="flex items-center gap-2">
          <Button variant={variant} size="sm">{variant}</Button>
          <Button variant={variant}>{variant}</Button>
          <Button variant={variant} size="lg">{variant}</Button>
          <Button variant={variant} size="icon" aria-label={variant}><Bell /></Button>
        </div>
      ))}
      <div className="flex items-center gap-2">
        {['default', 'secondary', 'destructive', 'outline'].map((variant) => <Badge key={variant} variant={variant}>{variant}</Badge>)}
        <Kbd>⌘K</Kbd><Spinner /><Avatar name="Sam" /><SourceLogo source="github" /><SourceLogo source="bitbucket" /><SourceLogo source="jira" />
      </div>
    </div>
  )
}

function Keys() {
  useListKeys()
  return null
}

function Lists() {
  return (
    <div className="grid gap-4">
      <Keys />
      <PageHeading title="Today" detail="Wed 30" description="A page's heading."><Button variant="ghost">Add</Button></PageHeading>
      <FilterBar action="#" search={{ name: 'q' }} active submit="Filter" />
      <ListSection title="Overdue" detail="2" accessory={<Button variant="ghost" size="sm">All</Button>} danger>
        <ListRow><span className="flex-1">A row</span><MetaText icon={<Calendar />} danger>Monday</MetaText></ListRow>
        <ListRow selected><span className="flex-1">A selected row</span><MetaText>Acme</MetaText></ListRow>
      </ListSection>
      <div className="task-group">
        <div className="task-group-head"><h2>Task group</h2></div>
        <div className="task-group-body">
          <div className="task-row"><span className="task-title">A task</span><div className="task-meta"><Badge variant="outline">chip</Badge></div></div>
          <ContextMenu groups={[[<DropdownMenuItem key="a">Open</DropdownMenuItem>]]}>
            <div className="task-row" data-test="context"><span className="task-title">Right-click me</span></div>
          </ContextMenu>
        </div>
      </div>
      <GroupStrip label="Birthdays"><Chip color="#3a7bd5" detail="today">Sam</Chip><Chip onRemove={() => {}}>Alex</Chip></GroupStrip>
      <Hairline />
      <div className="max-w-md">
        <FieldRow label="Name"><Input defaultValue="Acme" /></FieldRow>
      </div>
      <Properties><Property label="Status">Active</Property><Property label="Owner">Sam</Property></Properties>
      <Facts><Fact label="Open" value="12" /><Fact label="Late" value="2" /></Facts>
      <ActivityList><ActivityItem time="2 h">Sam closed it</ActivityItem></ActivityList>
    </div>
  )
}

function Surfaces() {
  return (
    <div className="grid max-w-xl gap-4">
      <Alert><AlertTitle>Alert</AlertTitle><AlertDescription>Something to know.</AlertDescription></Alert>
      <Alert variant="destructive"><AlertTitle>Failed</AlertTitle><AlertDescription>Something went wrong.</AlertDescription></Alert>
      <Card data-panel="">
        <CardHeader><CardTitle>Card</CardTitle><CardDescription>Description</CardDescription></CardHeader>
        <CardContent>Content</CardContent>
        <CardFooter>Footer</CardFooter>
      </Card>
      <Table>
        <TableCaption>Caption</TableCaption>
        <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Hours</TableHead></TableRow></TableHeader>
        <TableBody><TableRow><TableCell>Acme</TableCell><TableCell>4</TableCell></TableRow></TableBody>
        <TableFooter><TableRow><TableCell>Total</TableCell><TableCell>4</TableCell></TableRow></TableFooter>
      </Table>
      <Tabs defaultValue="a">
        <TabsList><TabsTrigger value="a">One</TabsTrigger><TabsTrigger value="b">Two</TabsTrigger></TabsList>
        <TabsContent value="a">First tab</TabsContent><TabsContent value="b">Second tab</TabsContent>
      </Tabs>
      <Empty>
        <EmptyHeader><EmptyMedia variant="icon"><Inbox /></EmptyMedia><EmptyTitle>Nothing here</EmptyTitle><EmptyDescription>Empty state.</EmptyDescription></EmptyHeader>
        <EmptyContent><Button variant="outline">Add</Button></EmptyContent>
      </Empty>
      <Skeleton className="h-6 w-48" />
      <ProgressBar value={60} label="Progress" />
      <ThemeSwitch app="pm" />
      <ThemeSample app="pm" mode="dark" label="Dark" />
    </div>
  )
}

function Toggle() {
  const { state } = useSidebar()
  return <span className="text-xs text-muted-foreground">{state}</span>
}

function Shell() {
  return (
    <CommandPalette groups={[{ heading: 'Views', items: [{ key: 'today', label: 'Today', icon: Home }] }]}>
      <SidebarProvider className="h-[34rem] min-h-0 overflow-hidden border border-border">
        <Sidebar collapsible="none" variant="chrome">
          <SidebarHeader><CommandPaletteTrigger /></SidebarHeader>
          <SidebarContent>
            <SidebarSection label="Work" onToggle={() => {}}>
              <SidebarMenuItem><SidebarMenuButton isActive tooltip="Today"><Home /><span>Today</span></SidebarMenuButton></SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton><Inbox /><span>Inbox</span></SidebarMenuButton>
                <SidebarMenuSub><SidebarMenuSubItem><SidebarMenuSubButton href="#"><span>Saved view</span></SidebarMenuSubButton></SidebarMenuSubItem></SidebarMenuSub>
              </SidebarMenuItem>
            </SidebarSection>
            <SidebarGroup>
              <SidebarGroupLabel>More</SidebarGroupLabel>
              <SidebarGroupContent><SidebarMenu><SidebarMenuItem><SidebarMenuButton><Settings /><span>Settings</span></SidebarMenuButton></SidebarMenuItem></SidebarMenu></SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter><Toggle /></SidebarFooter>
          <SidebarRail />
        </Sidebar>
        <SidebarInset>
          <ContentSheet toolbar={<SidebarTrigger />}><PageHeading title="Page" /></ContentSheet>
        </SidebarInset>
      </SidebarProvider>
    </CommandPalette>
  )
}

// What opens over the page, one at a time: `?open=<name>` shows it.
const overlays = {
  dialog: (
    <Dialog defaultOpen>
      <DialogTrigger>Open</DialogTrigger>
      <DialogContent draggable><DialogTitle>Dialog</DialogTitle><DialogDescription>Over the page.</DialogDescription><Input /><DialogClose asChild><Button>Done</Button></DialogClose></DialogContent>
    </Dialog>
  ),
  sheet: (
    <Sheet defaultOpen>
      <SheetTrigger>Open</SheetTrigger>
      <SheetContent><SheetTitle>Sheet</SheetTitle><SheetDescription>From the side.</SheetDescription><SheetClose asChild><Button variant="outline">Done</Button></SheetClose></SheetContent>
    </Sheet>
  ),
  menu: (
    <DropdownMenu defaultOpen>
      <DropdownMenuTrigger>Menu</DropdownMenuTrigger>
      <DropdownMenuContent align="start">
        <DropdownMenuLabel>Label</DropdownMenuLabel>
        <DropdownMenuItem>Item</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuSub defaultOpen><DropdownMenuSubTrigger>More</DropdownMenuSubTrigger><DropdownMenuSubContent><DropdownMenuItem>Under</DropdownMenuItem></DropdownMenuSubContent></DropdownMenuSub>
        <DropdownMenuGroups groups={[[<DropdownMenuItem key="d" variant="destructive">Delete</DropdownMenuItem>]]} />
      </DropdownMenuContent>
    </DropdownMenu>
  ),
  select: <RichSelect value="one" onValueChange={() => {}} options={options} searchable defaultOpen aria-label="Client" className="w-60" />,
  palette: <CommandPalette open groups={[{ heading: 'Views', items: [{ key: 'today', label: 'Today', icon: Home }] }]} />,
  login: <LoginForm brand={<strong>Sefer</strong>} onSubmit={async () => {}} onPasskey={async () => {}} />,
  toast: <Toaster />,
  popover: (
    <Popover defaultOpen>
      <PopoverAnchor />
      <PopoverTrigger>Open</PopoverTrigger>
      <PopoverContent>Over the page.<PopoverClose>Done</PopoverClose></PopoverContent>
    </Popover>
  ),
  alert: (
    <AlertDialog defaultOpen>
      <AlertDialogTrigger>Delete</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader><AlertDialogTitle>Delete?</AlertDialogTitle><AlertDialogDescription>This cannot be undone.</AlertDialogDescription></AlertDialogHeader>
        <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction>Delete</AlertDialogAction></AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  ),
}

function Gallery() {
  const open = new URLSearchParams(location.search).get('open')
  if (open) return <div className="p-6">{overlays[open]}</div>
  return (
    <main className="grid gap-10 p-6">
      <nav className="flex flex-wrap gap-3 text-sm">
        {Object.keys(overlays).map((name) => <a key={name} className="underline" href={`?open=${name}`}>{name}</a>)}
      </nav>
      <Fields />
      <Choosing />
      <Buttons />
      <div data-slot="page"><Lists /></div>
      <Surfaces />
      <Shell />
    </main>
  )
}

window.galleryOverlays = Object.keys(overlays)
window.galleryExports = Object.keys(UI)
createRoot(document.getElementById('root')).render(<Gallery />)
