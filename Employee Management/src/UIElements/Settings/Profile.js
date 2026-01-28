
import React from 'react';
import { useEffect, useState } from 'react';
import { FaStarOfLife } from "react-icons/fa";
import { Form, Button } from 'react-bootstrap';
import './Settings.css'
import { useCustomContext } from '../CustomComponents/CustomComponents';
import '../../Variable.css';
import { CognitoUser, AuthenticationDetails } from "amazon-cognito-identity-js";
import UserPool from '../../UserPool';
function Profile() {

    const username = localStorage.getItem('username');
    const [isLoading, setLoading] = useState(false);
    const [name, setName] = useState(username);
    const { showAlert, stopHudRotation, showToast, hud } = useCustomContext();

    const email = localStorage.getItem('email');

    const handleNameChange = (event) => {
        setName(event.target.value);
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        setLoading(true); // Show loading indicator

        const username = localStorage.getItem('username');

        // Check if the new name is the same as the current username
        if (username === name) {
            showAlert('Name cannot be the same', [{ label: 'OK', onClick: () => { }, color: 'var(--buttonColor)' }]);
            setLoading(false); // Hide loading indicator
            return;
        }

        // Check if the name is empty
        if (name === '') {
            showAlert('Name cannot be empty', [{ label: 'OK', onClick: () => { }, color: 'var(--buttonColor)' }]);
            setLoading(false); // Hide loading indicator
            return;
        }
        // Create a CognitoUser instance for the specified email. 
        // This object will be used to interact with Amazon Cognito services.
        const userData = {
            Username: email,
            Pool: UserPool,
        };


        const cognitoUser = new CognitoUser(userData);

        // Check if the user is authenticated (session exists and is valid)
        cognitoUser.getSession((err, session) => {
            if (err || !session.isValid()) {
                showToast({ message: "User is not authenticated. Please log in again." });
                setLoading(false); // Hide loading indicator
                stopHudRotation();
                return;
            }

            // Prepare updated attributes 
            const updatedAttributes = [
                { Name: 'name', Value: name } // Update the any attribute you want
            ];

            // Update attribute in Cognito
            cognitoUser.updateAttributes(updatedAttributes, (err, result) => {
                setLoading(false); // Hide loading indicator
                stopHudRotation();

                if (err) {
                    // Directly show error messages based on the error received
                    showToast({ message: `Error updating profile: ${err.message}`, type: 'warning' });
                    return;
                }

                // If successful, update the username in localStorage
                localStorage.setItem('username', name); // Save new username to localStorage
                showToast({ message: "Profile Name Updated Successfully!" });
            });
        });
    };

    return (
        <div className="card1 mx-auto ">
            <div className="card1-header text-right  rounded" >
                <h1 >Edit Profile</h1>
                <span>Set Up Your Personal Information</span>
            </div>
            <hr></hr>
            <div className="card1-body">
                <div className="row justify-content-center">
                    <div className="col-xl-12 col-lg-16 col-xs-24">
                        {isLoading ? (
                            <div style={{ textAlign: 'center', color: 'black', height: '600px', paddingTop: '300px', }}>
                                <>{hud('Please Wait...')}</>
                            </div>
                        ) : (
                            <Form onSubmit={handleSubmit} className="mx-auto d-block w-100">
                                <Form.Group controlId="formName" className="mx-auto w-50 text-left">
                                    <Form.Label className="d-block bold-label">
                                        <FaStarOfLife className="text-danger" style={{ width: '8px' }} /> Name :
                                    </Form.Label>
                                    <Form.Control
                                        type="text"
                                        name="name"
                                        defaultValue={username}
                                        value={name}
                                        onChange={handleNameChange}
                                        maxLength={50}
                                        required
                                        className="text-black mb-3 input-form"
                                    />
                                </Form.Group>
                                <Form.Group controlId="formEmail" className="mx-auto w-50 text-left">
                                    <Form.Label className='bold-label'>Email Id :</Form.Label>
                                    <br />
                                    <Form.Text className="text-muted">
                                        {email}
                                    </Form.Text>
                                    <br />
                                    <Button type="submit" className=" btn1 mx-auto  mt-4 border-0">
                                        Update Profile
                                    </Button>
                                </Form.Group>
                            </Form>
                        )}
                    </div>
                </div>
            </div>
        </div>

    )
}

export default Profile;