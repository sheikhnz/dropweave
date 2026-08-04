import { useState } from 'react'
import {
  ArrowRight,
  Copy,
  Download,
  FileUp,
  Inbox,
  Plus,
  QrCode,
  Settings,
  Share2,
  Trash2,
} from 'lucide-react'
import {
  Avatar,
  Badge,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Checkbox,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandPalette,
  CommandSeparator,
  CommandShortcut,
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  Dropdown,
  DropdownCheckboxItem,
  DropdownContent,
  DropdownItem,
  DropdownLabel,
  DropdownSeparator,
  DropdownShortcut,
  DropdownTrigger,
  EmptyState,
  IconButton,
  Input,
  Label,
  Progress,
  RadioGroup,
  RadioGroupItem,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Separator,
  Skeleton,
  Slider,
  Spinner,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
  Tooltip,
} from '@/components/ui'
import {
  ShowcaseBlock,
  ShowcaseStack,
} from '@/components/design-system/ShowcaseSection'
import { ICON_SIZES } from '@/lib/icons'
import { useToast } from '@/hooks/useToast'
import { useCommandShortcut } from '@/hooks/useCommandShortcut'

/**
 * Every component in every variant and state.
 *
 * The gallery uses realistic DropWeave copy rather than lorem ipsum, because
 * placeholder text hides the layout problems that real labels cause.
 */

export const ButtonGallery = () => {
  return (
    <ShowcaseStack>
      <ShowcaseBlock label="Variants">
        <Button variant="primary">Send file</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="danger">Cancel transfer</Button>
        <Button variant="link">Documentation</Button>
      </ShowcaseBlock>

      <ShowcaseBlock label="Sizes">
        <Button size="sm">Small</Button>
        <Button size="md">Medium</Button>
        <Button size="lg">Large</Button>
      </ShowcaseBlock>

      <ShowcaseBlock label="With icons">
        <Button variant="primary" leadingIcon={FileUp}>
          Choose file
        </Button>
        <Button variant="secondary" trailingIcon={ArrowRight}>
          Continue
        </Button>
        <Button
          variant="outline"
          leadingIcon={QrCode}
          trailingIcon={ArrowRight}
        >
          Start stream
        </Button>
      </ShowcaseBlock>

      <ShowcaseBlock label="States">
        <Button variant="primary" isLoading>
          Encoding
        </Button>
        <Button variant="secondary" disabled>
          Disabled
        </Button>
        <Button variant="primary" asChild>
          <a href="#buttons">Rendered as a link</a>
        </Button>
      </ShowcaseBlock>

      <ShowcaseBlock label="Icon buttons">
        <IconButton icon={Settings} label="Settings" variant="ghost" />
        <IconButton icon={Copy} label="Copy link" variant="secondary" />
        <IconButton icon={Share2} label="Share" variant="outline" />
        <IconButton icon={Trash2} label="Delete" variant="danger" />
        <IconButton icon={Plus} label="Add" variant="primary" size="sm" />
        <IconButton icon={Plus} label="Add" variant="primary" size="md" />
        <IconButton icon={Plus} label="Add" variant="primary" size="lg" />
        <IconButton icon={Download} label="Download" isLoading />
      </ShowcaseBlock>

      <ShowcaseBlock label="Full width">
        <div className="w-full max-w-sm">
          <Button variant="primary" fullWidth leadingIcon={QrCode}>
            Begin optical transfer
          </Button>
        </div>
      </ShowcaseBlock>
    </ShowcaseStack>
  )
}

const CHUNK_OPTIONS = [
  { value: 'small', label: 'Small (512 B)' },
  { value: 'medium', label: 'Medium (1 KB)' },
  { value: 'large', label: 'Large (2 KB)' },
]

export const FormGallery = () => {
  const [errorCorrection, setErrorCorrection] = useState('medium')
  const [isVerified, setIsVerified] = useState<boolean | 'indeterminate'>(
    'indeterminate',
  )

  return (
    <ShowcaseStack>
      <ShowcaseBlock
        label="Inputs"
        className="flex-col items-stretch sm:max-w-sm"
      >
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="showcase-name" isRequired>
            Transfer name
          </Label>
          <Input id="showcase-name" placeholder="Quarterly report" required />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="showcase-search">With icon</Label>
          <Input
            id="showcase-search"
            leadingIcon={QrCode}
            placeholder="Search transfers"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="showcase-invalid">Invalid</Label>
          <Input
            id="showcase-invalid"
            isInvalid
            defaultValue="not-a-file"
            aria-describedby="showcase-invalid-error"
          />
          <p id="showcase-invalid-error" className="text-caption text-danger">
            Choose a file under 25 MB.
          </p>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="showcase-disabled">Disabled</Label>
          <Input
            id="showcase-disabled"
            disabled
            placeholder="Unavailable offline"
          />
        </div>
      </ShowcaseBlock>

      <ShowcaseBlock
        label="Sizes"
        className="flex-col items-stretch sm:max-w-sm"
      >
        <Input size="sm" placeholder="Small" />
        <Input size="md" placeholder="Medium" />
        <Input size="lg" placeholder="Large" />
      </ShowcaseBlock>

      <ShowcaseBlock
        label="Textarea"
        className="flex-col items-stretch sm:max-w-sm"
      >
        <Label htmlFor="showcase-notes">Notes</Label>
        <Textarea
          id="showcase-notes"
          placeholder="Anything the recipient should know"
        />
      </ShowcaseBlock>

      <ShowcaseBlock
        label="Select"
        className="flex-col items-stretch sm:max-w-sm"
      >
        <Label htmlFor="showcase-chunk">Chunk size</Label>
        <Select defaultValue="medium">
          <SelectTrigger id="showcase-chunk">
            <SelectValue placeholder="Select a chunk size" />
          </SelectTrigger>
          <SelectContent>
            {CHUNK_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </ShowcaseBlock>

      <ShowcaseBlock label="Checkbox">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <Checkbox id="showcase-check-on" defaultChecked />
            <Label htmlFor="showcase-check-on">
              Verify checksum after transfer
            </Label>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox id="showcase-check-off" />
            <Label htmlFor="showcase-check-off">Loop the frame stream</Label>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              id="showcase-check-mixed"
              checked={isVerified}
              onCheckedChange={setIsVerified}
            />
            <Label htmlFor="showcase-check-mixed">
              Indeterminate (click to resolve)
            </Label>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox id="showcase-check-disabled" disabled defaultChecked />
            <Label htmlFor="showcase-check-disabled">Disabled</Label>
          </div>
        </div>
      </ShowcaseBlock>

      <ShowcaseBlock label="Radio group">
        <fieldset className="flex flex-col gap-3">
          <legend className="mb-1 text-caption font-medium text-foreground-subtle">
            Error correction level
          </legend>
          <RadioGroup
            value={errorCorrection}
            onValueChange={setErrorCorrection}
          >
            <div className="flex items-center gap-2">
              <RadioGroupItem value="low" id="showcase-ec-low" />
              <Label htmlFor="showcase-ec-low">Low, fastest throughput</Label>
            </div>
            <div className="flex items-center gap-2">
              <RadioGroupItem value="medium" id="showcase-ec-medium" />
              <Label htmlFor="showcase-ec-medium">Medium, balanced</Label>
            </div>
            <div className="flex items-center gap-2">
              <RadioGroupItem value="high" id="showcase-ec-high" />
              <Label htmlFor="showcase-ec-high">
                High, tolerates poor lighting
              </Label>
            </div>
          </RadioGroup>
        </fieldset>
      </ShowcaseBlock>

      <ShowcaseBlock label="Switch">
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <Switch id="showcase-switch-md" defaultChecked />
            <Label htmlFor="showcase-switch-md">Adaptive frame rate</Label>
          </div>
          <div className="flex items-center gap-2">
            <Switch id="showcase-switch-sm" size="sm" />
            <Label htmlFor="showcase-switch-sm">Small</Label>
          </div>
          <div className="flex items-center gap-2">
            <Switch id="showcase-switch-disabled" disabled />
            <Label htmlFor="showcase-switch-disabled">Disabled</Label>
          </div>
        </div>
      </ShowcaseBlock>

      <ShowcaseBlock label="Slider">
        <div className="flex max-w-sm flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="showcase-slider-md">Stream speed</Label>
            <Slider id="showcase-slider-md" defaultValue={8} min={4} max={20} />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="showcase-slider-sm">Small</Label>
            <Slider
              id="showcase-slider-sm"
              size="sm"
              defaultValue={128}
              min={64}
              max={256}
              step={32}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="showcase-slider-disabled">Disabled</Label>
            <Slider
              id="showcase-slider-disabled"
              defaultValue={40}
              disabled
            />
          </div>
        </div>
      </ShowcaseBlock>
    </ShowcaseStack>
  )
}

const TRANSFER_ROWS = [
  {
    id: 'tx-01',
    name: 'quarterly-report.pdf',
    size: '2.4 MB',
    status: 'Complete',
  },
  {
    id: 'tx-02',
    name: 'design-tokens.json',
    size: '18 KB',
    status: 'Streaming',
  },
  { id: 'tx-03', name: 'firmware.bin', size: '840 KB', status: 'Failed' },
]

export const DisplayGallery = () => {
  return (
    <ShowcaseStack>
      <ShowcaseBlock
        label="Cards"
        className="grid grid-cols-1 items-start gap-3 sm:grid-cols-3"
      >
        <Card>
          <CardHeader>
            <CardTitle>Outlined</CardTitle>
            <CardDescription>
              The default. A hairline border and a raised surface.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-small text-foreground-muted">
              Elevation comes from contrast, not from a shadow.
            </p>
          </CardContent>
          <CardFooter>
            <Button size="sm" variant="primary">
              Send
            </Button>
            <Button size="sm" variant="ghost">
              Cancel
            </Button>
          </CardFooter>
        </Card>

        <Card variant="subtle">
          <CardHeader>
            <CardTitle>Subtle</CardTitle>
            <CardDescription>
              Recedes into the page for secondary content.
            </CardDescription>
          </CardHeader>
        </Card>

        <Card variant="elevated">
          <CardHeader>
            <CardTitle>Elevated</CardTitle>
            <CardDescription>
              For the rare card that genuinely floats.
            </CardDescription>
          </CardHeader>
        </Card>
      </ShowcaseBlock>

      <ShowcaseBlock label="Badges">
        <Badge>Neutral</Badge>
        <Badge tone="primary">Primary</Badge>
        <Badge tone="success">Verified</Badge>
        <Badge tone="warning">Degraded</Badge>
        <Badge tone="danger">Failed</Badge>
        <Badge tone="info">Info</Badge>
      </ShowcaseBlock>

      <ShowcaseBlock label="Badge appearances">
        <Badge tone="success" appearance="subtle">
          Subtle
        </Badge>
        <Badge tone="success" appearance="solid">
          Solid
        </Badge>
        <Badge tone="success" appearance="outline">
          Outline
        </Badge>
        <Badge tone="primary" icon={QrCode}>
          With icon
        </Badge>
        <Badge tone="neutral" size="sm">
          Small
        </Badge>
      </ShowcaseBlock>

      <ShowcaseBlock label="Avatars">
        <Avatar name="Ada Lovelace" size="sm" />
        <Avatar name="Ada Lovelace" size="md" />
        <Avatar name="Grace Hopper" size="lg" />
        <Avatar name="Alan Turing" size="xl" />
        <Avatar name="Pixel 9" shape="square" size="lg" />
      </ShowcaseBlock>

      <ShowcaseBlock
        label="Progress"
        className="flex-col items-stretch sm:max-w-md"
      >
        <Progress value={72} />
        <Progress value={44} tone="success" size="lg" />
        <Progress value={88} tone="warning" />
        <Progress value={null} />
      </ShowcaseBlock>

      <ShowcaseBlock label="Spinners">
        <Spinner size="sm" />
        <Spinner size="md" />
        <Spinner size="lg" />
        <Spinner size="xl" />
      </ShowcaseBlock>

      <ShowcaseBlock
        label="Skeletons"
        className="flex-col items-stretch sm:max-w-sm"
      >
        <div className="flex items-center gap-3">
          <Skeleton shape="circle" className="size-10" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton shape="text" className="w-2/3" />
            <Skeleton shape="text" className="w-1/3" />
          </div>
        </div>
        <Skeleton className="h-24 w-full" />
      </ShowcaseBlock>

      <ShowcaseBlock label="Separator" className="flex-col items-stretch">
        <div className="flex items-center gap-3 text-small text-foreground-muted">
          <span>Sender</span>
          <Separator orientation="vertical" className="h-4" />
          <span>Encoder</span>
          <Separator orientation="vertical" className="h-4" />
          <span>Receiver</span>
        </div>
        <Separator />
      </ShowcaseBlock>

      <ShowcaseBlock label="Breadcrumb" className="items-stretch">
        <Breadcrumb>
          <BreadcrumbItem>
            <BreadcrumbLink href="#display">Transfers</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbLink href="#display">Outgoing</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>quarterly-report.pdf</BreadcrumbPage>
          </BreadcrumbItem>
        </Breadcrumb>
      </ShowcaseBlock>

      <ShowcaseBlock label="Table" className="items-stretch">
        <Card className="w-full overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>File</TableHead>
                <TableHead>Size</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {TRANSFER_ROWS.map((row, index) => (
                <TableRow key={row.id} isSelected={index === 1}>
                  <TableCell className="font-mono text-mono">
                    {row.name}
                  </TableCell>
                  <TableCell className="text-foreground-muted">
                    {row.size}
                  </TableCell>
                  <TableCell>
                    <Badge
                      tone={
                        row.status === 'Complete'
                          ? 'success'
                          : row.status === 'Failed'
                            ? 'danger'
                            : 'info'
                      }
                    >
                      {row.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </ShowcaseBlock>

      <ShowcaseBlock label="Empty state" className="items-stretch">
        <Card className="w-full">
          <EmptyState
            icon={Inbox}
            title="No transfers yet"
            description="Choose a file to begin streaming it as animated QR frames."
            action={
              <Button variant="primary" size="sm" leadingIcon={FileUp}>
                Choose file
              </Button>
            }
          />
        </Card>
      </ShowcaseBlock>
    </ShowcaseStack>
  )
}

export const NavigationGallery = () => {
  return (
    <ShowcaseStack>
      <ShowcaseBlock label="Tabs, underline" className="items-stretch">
        <Tabs defaultValue="send" className="w-full max-w-lg">
          <TabsList>
            <TabsTrigger value="send">Send</TabsTrigger>
            <TabsTrigger value="receive">Receive</TabsTrigger>
            <TabsTrigger value="history">History</TabsTrigger>
          </TabsList>
          <TabsContent value="send">
            <p className="text-small text-foreground-muted">
              Pick a file and DropWeave encodes it into a QR frame stream.
            </p>
          </TabsContent>
          <TabsContent value="receive">
            <p className="text-small text-foreground-muted">
              Point the camera at the sending screen to reconstruct the file.
            </p>
          </TabsContent>
          <TabsContent value="history">
            <p className="text-small text-foreground-muted">
              Past transfers on this device.
            </p>
          </TabsContent>
        </Tabs>
      </ShowcaseBlock>

      <ShowcaseBlock label="Tabs, segmented" className="items-stretch">
        <Tabs defaultValue="grid" className="w-full max-w-lg">
          <TabsList variant="segmented">
            <TabsTrigger variant="segmented" value="grid">
              Grid
            </TabsTrigger>
            <TabsTrigger variant="segmented" value="list">
              List
            </TabsTrigger>
          </TabsList>
          <TabsContent value="grid">
            <p className="text-small text-foreground-muted">Grid view.</p>
          </TabsContent>
          <TabsContent value="list">
            <p className="text-small text-foreground-muted">List view.</p>
          </TabsContent>
        </Tabs>
      </ShowcaseBlock>
    </ShowcaseStack>
  )
}

const COMMAND_ITEMS = [
  { label: 'Send a file', shortcut: 'S', icon: FileUp },
  { label: 'Receive a file', shortcut: 'R', icon: Download },
  { label: 'Show QR stream', shortcut: 'Q', icon: QrCode },
]

export const OverlayGallery = () => {
  const [isPaletteOpen, setIsPaletteOpen] = useState(false)
  const [showFrameNumbers, setShowFrameNumbers] = useState(true)
  const { toast } = useToast()

  useCommandShortcut({
    onTrigger: () => setIsPaletteOpen((current) => !current),
  })

  return (
    <ShowcaseStack>
      <ShowcaseBlock label="Dialog">
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="secondary">Open dialog</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Cancel this transfer?</DialogTitle>
              <DialogDescription>
                The receiving device keeps whatever frames it has already
                decoded, but the file cannot be rebuilt until the stream
                finishes.
              </DialogDescription>
            </DialogHeader>
            <DialogBody>
              <p className="text-small text-foreground-muted">
                Transfers can be resumed later from the history tab.
              </p>
            </DialogBody>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="ghost">Keep streaming</Button>
              </DialogClose>
              <DialogClose asChild>
                <Button variant="danger">Cancel transfer</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </ShowcaseBlock>

      <ShowcaseBlock label="Drawer">
        <Drawer>
          <DrawerTrigger asChild>
            <Button variant="secondary">Open from right</Button>
          </DrawerTrigger>
          <DrawerContent>
            <DrawerHeader>
              <DrawerTitle>Transfer settings</DrawerTitle>
              <DrawerDescription>
                Applies to every new stream on this device.
              </DrawerDescription>
            </DrawerHeader>
            <DrawerBody>
              <p className="text-small text-foreground-muted">
                A drawer is a dialog anchored to an edge, so it inherits the
                same focus trap and Escape handling.
              </p>
            </DrawerBody>
          </DrawerContent>
        </Drawer>

        <Drawer>
          <DrawerTrigger asChild>
            <Button variant="outline">Open from bottom</Button>
          </DrawerTrigger>
          <DrawerContent side="bottom">
            <DrawerHeader>
              <DrawerTitle>Nearby devices</DrawerTitle>
              <DrawerDescription>
                No pairing required. Just point a camera.
              </DrawerDescription>
            </DrawerHeader>
            <DrawerBody>
              <p className="text-small text-foreground-muted">
                Bottom-anchored panel.
              </p>
            </DrawerBody>
          </DrawerContent>
        </Drawer>
      </ShowcaseBlock>

      <ShowcaseBlock label="Dropdown">
        <Dropdown>
          <DropdownTrigger asChild>
            <Button variant="secondary" trailingIcon={Settings}>
              Options
            </Button>
          </DropdownTrigger>
          <DropdownContent align="start">
            <DropdownLabel>Stream</DropdownLabel>
            {/* `inset` reserves the same indicator gutter the checkbox item below uses,
                so labels in a mixed menu share one left edge. */}
            <DropdownItem inset>
              Copy share link
              <DropdownShortcut>C</DropdownShortcut>
            </DropdownItem>
            <DropdownItem inset>
              Download frames
              <DropdownShortcut>D</DropdownShortcut>
            </DropdownItem>
            <DropdownSeparator />
            <DropdownCheckboxItem
              checked={showFrameNumbers}
              onCheckedChange={setShowFrameNumbers}
            >
              Show frame numbers
            </DropdownCheckboxItem>
            <DropdownSeparator />
            <DropdownItem inset isDanger>
              Cancel transfer
              <DropdownShortcut>X</DropdownShortcut>
            </DropdownItem>
          </DropdownContent>
        </Dropdown>
      </ShowcaseBlock>

      <ShowcaseBlock label="Tooltip">
        <Tooltip content="Regenerate the frame stream">
          <IconButton icon={QrCode} label="Regenerate" variant="secondary" />
        </Tooltip>
        <Tooltip content="Copied to clipboard" side="right">
          <Button variant="outline" leadingIcon={Copy}>
            Hover me
          </Button>
        </Tooltip>
      </ShowcaseBlock>

      <ShowcaseBlock label="Toast">
        <Button
          variant="secondary"
          onClick={() =>
            toast({
              title: 'Transfer queued',
              description: 'Encoding 412 frames.',
            })
          }
        >
          Neutral
        </Button>
        <Button
          variant="secondary"
          onClick={() =>
            toast({
              tone: 'success',
              title: 'File reconstructed',
              description: 'Checksum verified against the sender.',
            })
          }
        >
          Success
        </Button>
        <Button
          variant="secondary"
          onClick={() =>
            toast({
              tone: 'warning',
              title: 'Frame rate reduced',
              description: 'The camera is dropping frames in this lighting.',
            })
          }
        >
          Warning
        </Button>
        <Button
          variant="secondary"
          onClick={() =>
            toast({
              tone: 'danger',
              title: 'Transfer failed',
              description: 'Too many frames were missed to rebuild the file.',
              action: {
                label: 'Retry',
                onClick: () => toast({ title: 'Retrying transfer' }),
              },
            })
          }
        >
          Danger with action
        </Button>
      </ShowcaseBlock>

      <ShowcaseBlock label="Command palette">
        <Button variant="secondary" onClick={() => setIsPaletteOpen(true)}>
          Open palette
          <DropdownShortcut>&#8984;K</DropdownShortcut>
        </Button>
        <CommandPalette open={isPaletteOpen} onOpenChange={setIsPaletteOpen}>
          <CommandInput />
          <CommandList>
            <CommandEmpty>No matching commands.</CommandEmpty>
            <CommandGroup heading="Transfers">
              {COMMAND_ITEMS.map((item) => {
                const Icon = item.icon

                return (
                  <CommandItem
                    key={item.label}
                    onSelect={() => setIsPaletteOpen(false)}
                  >
                    <Icon size={ICON_SIZES.sm} aria-hidden="true" />
                    {item.label}
                    <CommandShortcut>{item.shortcut}</CommandShortcut>
                  </CommandItem>
                )
              })}
            </CommandGroup>
            <CommandSeparator />
            <CommandGroup heading="Application">
              <CommandItem onSelect={() => setIsPaletteOpen(false)}>
                <Settings size={ICON_SIZES.sm} aria-hidden="true" />
                Open settings
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </CommandPalette>
      </ShowcaseBlock>
    </ShowcaseStack>
  )
}
