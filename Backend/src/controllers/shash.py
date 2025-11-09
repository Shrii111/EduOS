X=float(input(print("Enter the first side:")))
y=float(input(print("Enter the second side:")))
z=float(input(print("Enter the third side:")))
if x==y==z:
    print("The triangle is equilateral.")
elif x==y or y==z or z==x:
    print("The triangle is isoceles.")
else:
    print("The triangle is scalene.")