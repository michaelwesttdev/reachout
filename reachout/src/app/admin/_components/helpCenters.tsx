"use client"
import { createCenter, getHelpCenters, HelpCenter } from '@/actions/help_centers'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/hooks/use-toast'
import { Edit, Plus, Trash2 } from 'lucide-react'
import React, { useEffect, useState } from 'react'

type Props = {}

export default function HelpCenters({ }: Props) {
    const [helpCenters, setHelpCenters] = useState<HelpCenter[]>([])
 const toast  = useToast()
    useEffect(() => {
        getHelpCenters().then(setHelpCenters);
    }, [])

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const center: Omit<HelpCenter, "id" | "createdAt" | "rating"> = {
            name: formData.get("name") as string || "",
            type: formData.get("type") as string as any || "",
            address: formData.get("address") as string || "",
            phone: formData.get("phone") as string || "",
            hours: formData.get("hours") as string || "",
            latitude: formData.get("latitude") as any || "",
            longitude: formData.get("longitude") as any || "",
        };

        try {
            const res = await createCenter(center)
            if (!res) throw new Error();
            toast.showToast({
                title: "Success",
                description: "Center created.",
                variant: "success",
            })
        } catch (error) {
            toast.showToast({
                title: "Failure",
                description: "Center creation failed.",
                variant: "error",
            })
        }

    }
    return (
        <>
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-balance">Help Center Management</h2>
                    <p className="text-muted-foreground">Manage mental health support locations</p>
                </div>
                <Dialog>
                    <DialogTrigger asChild>
                        <Button className="bg-primary hover:bg-primary/90">
                            <Plus className="mr-2 h-4 w-4" />
                            Add Center
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Add Help Center</DialogTitle>
                            <DialogDescription>Add a new mental health support center</DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="name">Center Name</Label>
                                <Input name="name" placeholder="Enter center name" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="address">Address</Label>
                                <Textarea name="address" placeholder="Enter full address" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="phone">Phone Number</Label>
                                <Input name="phone" placeholder="Enter phone number" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="type">Type</Label>
                                {/* TODO: add a select here */}
                                <Select name='type'>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value='Clinic'>Clinic</SelectItem>
                                        <SelectItem value='Hotline'>Hotline</SelectItem>
                                        <SelectItem value='Rehab'>Rehab</SelectItem>
                                        <SelectItem value='Counseling'>Counseling</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="hours">Hours of Work</Label>
                                <Input name="hours" placeholder="Enter hours of work" />
                            </div>
                            <div className='flex items-center gap-10'>
                                <div className="space-y-2">
                                    <Label htmlFor="latitude">Latitude</Label>
                                    <Input name="latitude" placeholder="Enter latitude" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="longitude">Longitude</Label>
                                    <Input name="longitude" placeholder="Enter longitude" />
                                </div>
                            </div>
                            <Button className="w-full bg-primary hover:bg-primary/90">Add Center</Button>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                {helpCenters.map((center) => (
                    <Card key={center.id}>
                        <CardHeader>
                            <CardTitle className="text-balance">{center.name}</CardTitle>
                            <CardDescription>{center.address}</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2">
                                <p className="text-sm">
                                    <strong>Phone:</strong> {center.phone}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    Coordinates: {center.latitude}, {center.longitude}
                                </p>
                                <div className="flex items-center gap-2 pt-2">
                                    <Button variant="outline" size="sm">
                                        <Edit className="h-3 w-3" />
                                    </Button>
                                    <Button variant="outline" size="sm">
                                        <Trash2 className="h-3 w-3" />
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </>
    )
}