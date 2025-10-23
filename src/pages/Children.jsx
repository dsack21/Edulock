
import React, { useState, useEffect } from "react";
import { Child } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { 
  AlertDialog, 
  AlertDialogAction, 
  AlertDialogCancel, 
  AlertDialogContent, 
  AlertDialogDescription, 
  AlertDialogFooter, 
  AlertDialogHeader, 
  AlertDialogTitle, 
  AlertDialogTrigger 
} from "@/components/ui/alert-dialog";
import { Plus, Users, Edit, Trash2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Children() {
  const [children, setChildren] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingChild, setEditingChild] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    age: "",
    grade: ""
  });
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    loadChildren();
  }, []);

  const loadChildren = async () => {
    const data = await Child.list();
    setChildren(data);
  };

  const resetForm = () => {
    setFormData({ name: "", age: "", grade: "" });
    setEditingChild(null);
    setShowAddForm(false);
  };

  const handleEdit = (child) => {
    setEditingChild(child);
    setFormData({
      name: child.name,
      age: child.age.toString(),
      grade: child.grade
    });
    setShowAddForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const childData = {
        ...formData,
        age: parseInt(formData.age),
        parent_email: "parent@example.com" // This would come from user context in real app
      };

      if (editingChild) {
        await Child.update(editingChild.id, childData);
      } else {
        await Child.create(childData);
      }

      resetForm();
      loadChildren();
    } catch (error) {
      console.error("Error saving child:", error);
    }
  };

  const handleDelete = async (childId) => {
    setDeleting(childId);
    try {
      await Child.delete(childId);
      loadChildren();
    } catch (error) {
      console.error("Error deleting child:", error);
    } finally {
      setDeleting(null);
    }
  };

  const getAgeGroup = (age) => {
    if (age <= 8) return "Elementary";
    if (age <= 13) return "Middle School"; 
    return "High School";
  };

  const getGradeColor = (grade) => {
    const colors = {
      "K": "bg-pink-100 text-pink-800",
      "1": "bg-red-100 text-red-800",
      "2": "bg-orange-100 text-orange-800",
      "3": "bg-yellow-100 text-yellow-800",
      "4": "bg-green-100 text-green-800",
      "5": "bg-blue-100 text-blue-800",
      "6": "bg-indigo-100 text-indigo-800",
      "7": "bg-purple-100 text-purple-800",
      "8": "bg-pink-100 text-pink-800",
      "9": "bg-red-100 text-red-800",
      "10": "bg-orange-100 text-orange-800",
      "11": "bg-green-100 text-green-800",
      "12": "bg-blue-100 text-blue-800"
    };
    return colors[grade] || "bg-gray-100 text-gray-800";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-6">
      <div className="max-w-6xl mx-auto space-y-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-between items-center"
        >
          <div>
            <h1 className="text-3xl font-bold text-slate-800 mb-2">Manage Children</h1>
            <p className="text-slate-600">Add and configure settings for each child</p>
          </div>
          <Button
            onClick={() => setShowAddForm(true)}
            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
          >
            <Plus className="w-5 h-5 mr-2" />
            Add Child
          </Button>
        </motion.div>

        <AnimatePresence>
          {showAddForm && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <Card className="bg-white/80 backdrop-blur-sm border-slate-200/60">
                <CardHeader>
                  <CardTitle>{editingChild ? 'Edit Child' : 'Add New Child'}</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid md:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="name">Child's Name</Label>
                        <Input
                          id="name"
                          value={formData.name}
                          onChange={(e) => setFormData({...formData, name: e.target.value})}
                          placeholder="Enter name"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="age">Age</Label>
                        <Input
                          id="age"
                          type="number"
                          value={formData.age}
                          onChange={(e) => setFormData({...formData, age: e.target.value})}
                          placeholder="Enter age"
                          min="5"
                          max="18"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="grade">Grade</Label>
                        <Select
                          value={formData.grade}
                          onValueChange={(value) => setFormData({...formData, grade: value})}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select grade" />
                          </SelectTrigger>
                          <SelectContent>
                            {["K", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"].map(grade => (
                              <SelectItem key={grade} value={grade}>Grade {grade}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="flex justify-end gap-3">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={resetForm}
                      >
                        Cancel
                      </Button>
                      <Button type="submit">
                        {editingChild ? 'Update Child' : 'Add Child'}
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {children.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-16"
          >
            <div className="w-24 h-24 bg-gradient-to-br from-blue-50 to-indigo-100 rounded-3xl mx-auto mb-6 flex items-center justify-center">
              <Users className="w-12 h-12 text-blue-500" />
            </div>
            <h3 className="text-2xl font-bold text-slate-800 mb-2">No children added yet</h3>
            <p className="text-slate-600 mb-6 max-w-md mx-auto">
              Get started by adding your first child to begin setting up educational screen controls
            </p>
            <Button
              onClick={() => setShowAddForm(true)}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
            >
              <Plus className="w-5 h-5 mr-2" />
              Add Your First Child
            </Button>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {children.map((child, index) => (
              <motion.div
                key={child.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="bg-white/80 backdrop-blur-sm border-slate-200/60 hover:shadow-lg transition-all duration-300">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-full flex items-center justify-center">
                          <span className="text-white font-bold text-lg">
                            {child.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <h3 className="font-bold text-slate-800">{child.name}</h3>
                          <p className="text-sm text-slate-600">{getAgeGroup(child.age)}</p>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium text-slate-600">Age:</span>
                        <Badge variant="secondary">{child.age} years old</Badge>
                      </div>
                      
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium text-slate-600">Grade:</span>
                        <Badge className={getGradeColor(child.grade)}>
                          Grade {child.grade}
                        </Badge>
                      </div>
                    </div>

                    <div className="flex gap-2 mt-6">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="flex-1"
                        onClick={() => handleEdit(child)}
                      >
                        <Edit className="w-4 h-4 mr-2" />
                        Edit
                      </Button>
                      
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            disabled={deleting === child.id}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete {child.name}?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This will permanently delete {child.name}'s profile and all associated settings. 
                              This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              className="bg-red-600 hover:bg-red-700"
                              onClick={() => handleDelete(child.id)}
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
